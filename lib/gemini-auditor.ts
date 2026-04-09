import { GoogleGenAI } from '@google/genai'
import {
  buildSearchPrompt,
  buildVisibilityJsonPrompt,
  buildAuditPrompt,
  buildStrategyPrompt,
} from '@/prompts'
import type { AuditResult, VisibilityResult, StrategyResult, FullAuditResult } from '@/types'

const MODEL = () => process.env.GEMINI_MODEL || 'gemini-2.5-flash'

const MAX_RETRY_ATTEMPTS = 3
const RETRY_DELAYS_MS = [1000, 2000] as const
const RETRY_JITTER_MS = 250

const RESOURCE_EXHAUSTED_MESSAGE = 'Gemini is rate-limited. Please try again after some time.'
const UNAVAILABLE_MESSAGE = 'Gemini is temporarily unavailable. Please try again after some time.'
const GENERIC_GEMINI_MESSAGE =
  'Something went wrong. Please try again after some time or contact admin.'

type GeminiRetryCode = 'GEMINI_RESOURCE_EXHAUSTED' | 'GEMINI_UNAVAILABLE' | 'GEMINI_ERROR'

interface NormalizedGeminiError {
  httpStatus: 429 | 503 | 502
  code: GeminiRetryCode
  userMessage: string
  retryable: boolean
}

type GeminiAuditErrorDetails = Omit<NormalizedGeminiError, 'retryable'>

interface GeminiErrorLike {
  status: number
  statusCode?: number
  code: GeminiRetryCode
  userMessage: string
  httpStatus: 429 | 503 | 502
}

class GeminiAuditError extends Error implements GeminiErrorLike {
  status: number
  statusCode?: number
  code: GeminiRetryCode
  userMessage: string
  httpStatus: 429 | 503 | 502

  constructor(details: GeminiAuditErrorDetails, cause: unknown) {
    super(details.userMessage)
    this.name = 'GeminiAuditError'
    this.status = details.httpStatus
    this.statusCode = details.httpStatus
    this.code = details.code
    this.userMessage = details.userMessage
    this.httpStatus = details.httpStatus
    ;(this as Error & { cause?: unknown }).cause = cause
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function parseJsonRecord(raw: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(raw)
    return isRecord(parsed) ? parsed : null
  } catch {
    return null
  }
}

function extractStatusToken(text: string): 'RESOURCE_EXHAUSTED' | 'UNAVAILABLE' | null {
  const upper = text.toUpperCase()
  if (upper.includes('RESOURCE_EXHAUSTED')) return 'RESOURCE_EXHAUSTED'
  if (upper.includes('UNAVAILABLE')) return 'UNAVAILABLE'
  return null
}

function normalizeGeminiError(error: unknown): NormalizedGeminiError {
  let statusCode: number | null = null
  let statusToken: 'RESOURCE_EXHAUSTED' | 'UNAVAILABLE' | null = null

  if (isRecord(error)) {
    if (typeof error.status === 'number') statusCode = error.status
    if (statusCode === null && typeof error.statusCode === 'number') statusCode = error.statusCode

    if (typeof error.message === 'string') {
      statusToken = extractStatusToken(error.message)

      const payload = parseJsonRecord(error.message)
      const payloadError = payload?.error
      if (isRecord(payloadError)) {
        if (statusCode === null && typeof payloadError.code === 'number')
          statusCode = payloadError.code
        if (statusToken === null && typeof payloadError.status === 'string') {
          statusToken = extractStatusToken(payloadError.status)
        }
      }
    }
  } else if (error instanceof Error) {
    statusToken = extractStatusToken(error.message)
  }

  if (statusCode === 429 || statusToken === 'RESOURCE_EXHAUSTED') {
    return {
      httpStatus: 429,
      code: 'GEMINI_RESOURCE_EXHAUSTED',
      userMessage: RESOURCE_EXHAUSTED_MESSAGE,
      retryable: true,
    }
  }

  if (statusCode === 503 || statusToken === 'UNAVAILABLE') {
    return {
      httpStatus: 503,
      code: 'GEMINI_UNAVAILABLE',
      userMessage: UNAVAILABLE_MESSAGE,
      retryable: true,
    }
  }

  return {
    httpStatus: 502,
    code: 'GEMINI_ERROR',
    userMessage: GENERIC_GEMINI_MESSAGE,
    retryable: false,
  }
}

function toGeminiAuditError(error: unknown): GeminiAuditError {
  const normalized = normalizeGeminiError(error)
  return new GeminiAuditError(
    {
      httpStatus: normalized.httpStatus,
      code: normalized.code,
      userMessage: normalized.userMessage,
    },
    error,
  )
}

function getRetryDelayMs(attempt: number): number {
  const fallbackDelay = RETRY_DELAYS_MS[RETRY_DELAYS_MS.length - 1] ?? 2000
  const baseDelay = RETRY_DELAYS_MS[Math.max(0, attempt - 1)] ?? fallbackDelay
  const jitter = Math.floor(Math.random() * (RETRY_JITTER_MS + 1))
  return baseDelay + jitter
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms))
}

type GenerateContentParams = Parameters<GoogleGenAI['models']['generateContent']>[0]
type GenerateContentResult = Awaited<ReturnType<GoogleGenAI['models']['generateContent']>>

async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: GenerateContentParams,
): Promise<GenerateContentResult> {
  let lastError: unknown

  for (let attempt = 1; attempt <= MAX_RETRY_ATTEMPTS; attempt += 1) {
    try {
      return await ai.models.generateContent(params)
    } catch (error) {
      lastError = error
      const normalized = normalizeGeminiError(error)
      const shouldRetry = normalized.retryable && attempt < MAX_RETRY_ATTEMPTS

      if (!shouldRetry) {
        throw toGeminiAuditError(error)
      }

      await sleep(getRetryDelayMs(attempt))
    }
  }

  throw toGeminiAuditError(lastError)
}

/** Strip Gemini citation markers and extract the first JSON block from a response. */
function extractJson(raw: string): string {
  let cleaned = raw.replace(/\[\d+\]/g, '')

  const fence = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
  if (fence?.[1]) {
    cleaned = fence[1].trim()
  } else {
    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')
    if (start !== -1 && end !== -1 && end > start) {
      cleaned = cleaned.slice(start, end + 1)
    }
  }

  // Fix trailing commas before } or ] (common Gemini quirk)
  cleaned = cleaned.replace(/,\s*([}\]])/g, '$1')

  return cleaned
}

export async function runFullGeoAudit(
  url: string,
  keyword: string,
  brandName: string,
): Promise<FullAuditResult> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set in environment')

  const ai = new GoogleGenAI({ apiKey })

  // Step 1a: Google search — natural text (grounding works best without JSON output)
  const searchResponse = await generateContentWithRetry(ai, {
    model: 'gemini-2.5-flash',
    contents: buildSearchPrompt(keyword),
    config: { tools: [{ googleSearch: {} }], temperature: 0.1, maxOutputTokens: 4096 },
  })
  const searchText = searchResponse.text ?? ''
  // search text length: searchText.length (removed console.log for production)

  // Step 1b: Convert search text to structured visibility JSON
  const visResponse = await generateContentWithRetry(ai, {
    model: 'gemini-2.5-flash',
    contents: buildVisibilityJsonPrompt(keyword, brandName, url, searchText),
    config: { temperature: 0.1, maxOutputTokens: 4096 },
  })

  let visibility: VisibilityResult
  try {
    visibility = JSON.parse(extractJson(visResponse.text ?? ''))
  } catch (e) {
    console.error('[GEO] visibility raw:', visResponse.text)
    throw new Error(`Failed to parse visibility JSON: ${(e as Error).message}`)
  }

  // Step 2: Site audit — fetch and analyse the URL
  const auditResponse = await generateContentWithRetry(ai, {
    model: MODEL(),
    contents: buildAuditPrompt(url, keyword, brandName),
    config: { tools: [{ urlContext: {} }], temperature: 0.2, maxOutputTokens: 8192 },
  })

  let audit: AuditResult
  try {
    const parsed: Omit<AuditResult, 'url'> = JSON.parse(extractJson(auditResponse.text ?? ''))
    audit = { url, ...parsed }
  } catch (e) {
    console.error('[GEO] audit raw:', auditResponse.text)
    throw new Error(`Failed to parse audit JSON: ${(e as Error).message}`)
  }

  // Step 3: GEO strategy — pure reasoning
  const stratResponse = await generateContentWithRetry(ai, {
    model: MODEL(),
    contents: buildStrategyPrompt(brandName, url, keyword, visibility, audit),
    config: { temperature: 0.3, maxOutputTokens: 8192 },
  })

  let strategy: StrategyResult
  try {
    strategy = JSON.parse(extractJson(stratResponse.text ?? ''))
  } catch (e) {
    console.error('[GEO] strategy raw:', stratResponse.text)
    throw new Error(`Failed to parse strategy JSON: ${(e as Error).message}`)
  }

  return { visibility, audit, strategy }
}
