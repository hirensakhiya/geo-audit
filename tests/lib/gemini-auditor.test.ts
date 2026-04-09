import { beforeEach, vi } from 'vitest'

const { generateContentMock, googleCtorSpy } = vi.hoisted(() => ({
  generateContentMock: vi.fn(),
  googleCtorSpy: vi.fn(),
}))

const {
  buildSearchPromptMock,
  buildVisibilityPromptMock,
  buildAuditPromptMock,
  buildStrategyPromptMock,
} = vi.hoisted(() => ({
  buildSearchPromptMock: vi.fn(),
  buildVisibilityPromptMock: vi.fn(),
  buildAuditPromptMock: vi.fn(),
  buildStrategyPromptMock: vi.fn(),
}))

vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    models = { generateContent: generateContentMock }
    constructor(args: unknown) {
      googleCtorSpy(args)
    }
  },
}))

vi.mock('@/prompts', () => ({
  buildSearchPrompt: buildSearchPromptMock,
  buildVisibilityJsonPrompt: buildVisibilityPromptMock,
  buildAuditPrompt: buildAuditPromptMock,
  buildStrategyPrompt: buildStrategyPromptMock,
}))

import { runFullGeoAudit } from '@/lib/gemini-auditor'

const VISIBILITY_JSON =
  '{"keyword":"crm","brand_name":"Brand","top_results":[],"brand_in_top10":false,"brand_position":null,"brand_mention_context":"x","competitor_brands":[],"visibility_score":0}'
const AUDIT_JSON =
  '{"overall_score":70,"summary":"Good","categories":{"structure":{"score":50,"findings":[],"improvements":[]},"authority":{"score":50,"findings":[],"improvements":[]},"extractability":{"score":50,"findings":[],"improvements":[]},"freshness":{"score":50,"findings":[],"improvements":[]},"definitions":{"score":50,"findings":[],"improvements":[]},"faq":{"score":50,"findings":[],"improvements":[]}},"top_actions":[]}'
const STRATEGY_JSON =
  '{"brand_found":false,"current_position":null,"target_position":5,"difficulty":"moderate","timeline_weeks":12,"immediate_wins":[],"content_strategy":[],"technical_fixes":[],"competitor_analysis":"ok","how_to_rank":"Step 1"}'

type MockGeminiError = Error & { status?: number }

function makeGeminiError(status: number, providerStatus: string): MockGeminiError {
  const error = new Error(
    JSON.stringify({
      error: {
        message: `Gemini failed: ${providerStatus}`,
        code: status,
        status: providerStatus,
      },
    }),
  ) as MockGeminiError
  error.name = 'ApiError'
  error.status = status
  return error
}

function makeGeminiErrorFromTokenMessage(providerStatus: string): MockGeminiError {
  const error = new Error(`provider says ${providerStatus}: please retry`) as MockGeminiError
  error.name = 'ApiError'
  return error
}

function makeGeminiErrorFromJsonPayloadWithoutTopLevelStatus(
  statusCode: number,
  providerStatus: string,
): MockGeminiError {
  const error = new Error(
    JSON.stringify({
      error: {
        message: `Gemini failed: ${providerStatus}`,
        code: statusCode,
        status: providerStatus,
      },
    }),
  ) as MockGeminiError
  error.name = 'ApiError'
  return error
}

describe('runFullGeoAudit', () => {
  beforeEach(() => {
    buildSearchPromptMock.mockReturnValue('search prompt')
    buildVisibilityPromptMock.mockReturnValue('visibility prompt')
    buildAuditPromptMock.mockReturnValue('audit prompt')
    buildStrategyPromptMock.mockReturnValue('strategy prompt')
  })

  it('throws if GEMINI_API_KEY is missing', async () => {
    delete process.env.GEMINI_API_KEY

    await expect(runFullGeoAudit('https://site.com', 'crm', 'Brand')).rejects.toThrow(
      'GEMINI_API_KEY is not set in environment',
    )
  })

  it('runs all three analyses and parses fenced/dirty JSON', async () => {
    process.env.GEMINI_API_KEY = 'key'
    process.env.GEMINI_MODEL = 'custom-model'

    generateContentMock
      .mockResolvedValueOnce({ text: 'Search text content' })
      .mockResolvedValueOnce({
        text: '```json\n{"keyword":"crm","brand_name":"Brand","top_results":[],"brand_in_top10":false,"brand_position":null,"brand_mention_context":"not found","competitor_brands":[],"visibility_score":0,}\n```',
      })
      .mockResolvedValueOnce({ text: AUDIT_JSON })
      .mockResolvedValueOnce({ text: STRATEGY_JSON })

    const result = await runFullGeoAudit('https://site.com', 'crm', 'Brand')

    expect(result.visibility.visibility_score).toBe(0)
    expect(result.audit.url).toBe('https://site.com')
    expect(result.audit.overall_score).toBe(70)
    expect(result.strategy.timeline_weeks).toBe(12)

    expect(generateContentMock).toHaveBeenCalledTimes(4)
    expect(generateContentMock.mock.calls[0]?.[0]).toMatchObject({
      model: 'gemini-2.5-flash',
      contents: 'search prompt',
    })
    expect(generateContentMock.mock.calls[2]?.[0]).toMatchObject({
      model: 'custom-model',
      contents: 'audit prompt',
    })
  })

  it('retries on 429 RESOURCE_EXHAUSTED and succeeds on later attempt', async () => {
    process.env.GEMINI_API_KEY = 'key'
    vi.useFakeTimers()

    try {
      generateContentMock
        .mockRejectedValueOnce(makeGeminiError(429, 'RESOURCE_EXHAUSTED'))
        .mockResolvedValueOnce({ text: 'Search text content' })
        .mockResolvedValueOnce({ text: VISIBILITY_JSON })
        .mockResolvedValueOnce({ text: AUDIT_JSON })
        .mockResolvedValueOnce({ text: STRATEGY_JSON })

      const runPromise = runFullGeoAudit('https://site.com', 'crm', 'Brand')
      await vi.runAllTimersAsync()
      const result = await runPromise

      expect(result.audit.overall_score).toBe(70)
      expect(generateContentMock).toHaveBeenCalledTimes(5)
    } finally {
      vi.useRealTimers()
    }
  })

  it('retries on 503 UNAVAILABLE and succeeds on later attempt', async () => {
    process.env.GEMINI_API_KEY = 'key'
    vi.useFakeTimers()

    try {
      generateContentMock
        .mockResolvedValueOnce({ text: 'Search text content' })
        .mockRejectedValueOnce(makeGeminiError(503, 'UNAVAILABLE'))
        .mockResolvedValueOnce({ text: VISIBILITY_JSON })
        .mockResolvedValueOnce({ text: AUDIT_JSON })
        .mockResolvedValueOnce({ text: STRATEGY_JSON })

      const runPromise = runFullGeoAudit('https://site.com', 'crm', 'Brand')
      await vi.runAllTimersAsync()
      const result = await runPromise

      expect(result.strategy.timeline_weeks).toBe(12)
      expect(generateContentMock).toHaveBeenCalledTimes(5)
    } finally {
      vi.useRealTimers()
    }
  })

  it('fails after 3 attempts for persistent 429 errors', async () => {
    process.env.GEMINI_API_KEY = 'key'
    vi.useFakeTimers()

    try {
      generateContentMock.mockRejectedValue(makeGeminiError(429, 'RESOURCE_EXHAUSTED'))

      const runPromise = runFullGeoAudit('https://site.com', 'crm', 'Brand')
      const rejection = expect(runPromise).rejects.toMatchObject({
        name: 'GeminiAuditError',
        httpStatus: 429,
        code: 'GEMINI_RESOURCE_EXHAUSTED',
        userMessage: 'Gemini is rate-limited. Please try again after some time.',
      })

      await vi.runAllTimersAsync()

      await rejection
      expect(generateContentMock).toHaveBeenCalledTimes(3)
    } finally {
      vi.useRealTimers()
    }
  })

  it('fails after 3 attempts for persistent 503 errors', async () => {
    process.env.GEMINI_API_KEY = 'key'
    vi.useFakeTimers()

    try {
      generateContentMock.mockRejectedValue(makeGeminiError(503, 'UNAVAILABLE'))

      const runPromise = runFullGeoAudit('https://site.com', 'crm', 'Brand')
      const rejection = expect(runPromise).rejects.toMatchObject({
        name: 'GeminiAuditError',
        httpStatus: 503,
        code: 'GEMINI_UNAVAILABLE',
        userMessage: 'Gemini is temporarily unavailable. Please try again after some time.',
      })

      await vi.runAllTimersAsync()

      await rejection
      expect(generateContentMock).toHaveBeenCalledTimes(3)
    } finally {
      vi.useRealTimers()
    }
  })

  it('does not retry non-retryable Gemini errors', async () => {
    process.env.GEMINI_API_KEY = 'key'

    generateContentMock.mockRejectedValue(makeGeminiError(400, 'INVALID_ARGUMENT'))

    await expect(runFullGeoAudit('https://site.com', 'crm', 'Brand')).rejects.toMatchObject({
      name: 'GeminiAuditError',
      httpStatus: 502,
      code: 'GEMINI_ERROR',
      userMessage: 'Something went wrong. Please try again after some time or contact admin.',
    })

    expect(generateContentMock).toHaveBeenCalledTimes(1)
  })

  it('classifies retryable errors from token message when status code is missing', async () => {
    process.env.GEMINI_API_KEY = 'key'
    vi.useFakeTimers()

    try {
      generateContentMock
        .mockRejectedValueOnce(makeGeminiErrorFromTokenMessage('RESOURCE_EXHAUSTED'))
        .mockResolvedValueOnce({ text: 'Search text content' })
        .mockResolvedValueOnce({ text: VISIBILITY_JSON })
        .mockResolvedValueOnce({ text: AUDIT_JSON })
        .mockResolvedValueOnce({ text: STRATEGY_JSON })

      const runPromise = runFullGeoAudit('https://site.com', 'crm', 'Brand')
      await vi.runAllTimersAsync()
      const result = await runPromise

      expect(result.visibility.visibility_score).toBe(0)
      expect(generateContentMock).toHaveBeenCalledTimes(5)
    } finally {
      vi.useRealTimers()
    }
  })

  it('classifies retryable errors from JSON payload when top-level status is missing', async () => {
    process.env.GEMINI_API_KEY = 'key'
    vi.useFakeTimers()

    try {
      generateContentMock
        .mockRejectedValueOnce(
          makeGeminiErrorFromJsonPayloadWithoutTopLevelStatus(503, 'UNAVAILABLE'),
        )
        .mockResolvedValueOnce({ text: 'Search text content' })
        .mockResolvedValueOnce({ text: VISIBILITY_JSON })
        .mockResolvedValueOnce({ text: AUDIT_JSON })
        .mockResolvedValueOnce({ text: STRATEGY_JSON })

      const runPromise = runFullGeoAudit('https://site.com', 'crm', 'Brand')
      await vi.runAllTimersAsync()
      const result = await runPromise

      expect(result.strategy.timeline_weeks).toBe(12)
      expect(generateContentMock).toHaveBeenCalledTimes(5)
    } finally {
      vi.useRealTimers()
    }
  })

  it('uses configured backoff delays with deterministic jitter', async () => {
    process.env.GEMINI_API_KEY = 'key'
    vi.useFakeTimers()
    const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0)
    const timeoutSpy = vi.spyOn(globalThis, 'setTimeout')

    try {
      generateContentMock.mockRejectedValue(makeGeminiError(429, 'RESOURCE_EXHAUSTED'))

      const runPromise = runFullGeoAudit('https://site.com', 'crm', 'Brand')
      const rejection = expect(runPromise).rejects.toMatchObject({
        code: 'GEMINI_RESOURCE_EXHAUSTED',
        httpStatus: 429,
      })

      await vi.runAllTimersAsync()
      await rejection

      const numericDelays = timeoutSpy.mock.calls
        .map((call) => call[1])
        .filter((delay): delay is number => typeof delay === 'number')

      expect(numericDelays).toEqual(expect.arrayContaining([1000, 2000]))
    } finally {
      randomSpy.mockRestore()
      timeoutSpy.mockRestore()
      vi.useRealTimers()
    }
  })

  it('throws helpful error when visibility JSON parsing fails', async () => {
    process.env.GEMINI_API_KEY = 'key'
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    generateContentMock
      .mockResolvedValueOnce({ text: 'Search text content' })
      .mockResolvedValueOnce({ text: 'not-json' })

    await expect(runFullGeoAudit('https://site.com', 'crm', 'Brand')).rejects.toThrow(
      'Failed to parse visibility JSON',
    )

    expect(errorSpy).toHaveBeenCalledWith('[GEO] visibility raw:', 'not-json')
  })

  it('throws helpful error when audit JSON parsing fails', async () => {
    process.env.GEMINI_API_KEY = 'key'
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    generateContentMock
      .mockResolvedValueOnce({ text: 'Search text content' })
      .mockResolvedValueOnce({ text: VISIBILITY_JSON })
      .mockResolvedValueOnce({ text: 'broken json' })

    await expect(runFullGeoAudit('https://site.com', 'crm', 'Brand')).rejects.toThrow(
      'Failed to parse audit JSON',
    )

    expect(errorSpy).toHaveBeenCalledWith('[GEO] audit raw:', 'broken json')
  })

  it('throws helpful error when strategy JSON parsing fails', async () => {
    process.env.GEMINI_API_KEY = 'key'
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    generateContentMock
      .mockResolvedValueOnce({ text: 'Search text content' })
      .mockResolvedValueOnce({ text: VISIBILITY_JSON })
      .mockResolvedValueOnce({ text: AUDIT_JSON })
      .mockResolvedValueOnce({ text: 'bad strategy json' })

    await expect(runFullGeoAudit('https://site.com', 'crm', 'Brand')).rejects.toThrow(
      'Failed to parse strategy JSON',
    )

    expect(errorSpy).toHaveBeenCalledWith('[GEO] strategy raw:', 'bad strategy json')
  })
})
