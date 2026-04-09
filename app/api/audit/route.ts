import { NextResponse } from 'next/server'
import { runFullGeoAudit } from '@/lib/gemini-auditor'
import { createClient } from '@/lib/supabase/server'
import { normaliseUrl } from '@/lib/utils'
import type { AuditRequest, AuditError, FullAuditResult } from '@/types'

export const dynamic = 'force-dynamic'
export const maxDuration = 120

const GENERIC_GEMINI_MESSAGE =
  'Something went wrong. Please try again after some time or contact admin.'

function isGeminiMappedError(error: unknown): error is {
  code: 'GEMINI_RESOURCE_EXHAUSTED' | 'GEMINI_UNAVAILABLE' | 'GEMINI_ERROR'
  userMessage: string
  httpStatus: 429 | 503 | 502
} {
  if (typeof error !== 'object' || error === null) return false

  const candidate = error as Partial<{
    code: string
    userMessage: unknown
    httpStatus: unknown
  }>

  return (
    (candidate.code === 'GEMINI_RESOURCE_EXHAUSTED' ||
      candidate.code === 'GEMINI_UNAVAILABLE' ||
      candidate.code === 'GEMINI_ERROR') &&
    typeof candidate.userMessage === 'string' &&
    (candidate.httpStatus === 429 || candidate.httpStatus === 503 || candidate.httpStatus === 502)
  )
}

export async function POST(request: Request) {
  let body: AuditRequest
  try {
    body = await request.json()
  } catch {
    return NextResponse.json<AuditError>(
      { error: 'Request body must be valid JSON', code: 'INVALID_URL' },
      { status: 400 },
    )
  }

  const rawUrl = body?.url?.trim()
  const keyword = body?.keyword?.trim()
  const brandName = body?.brandName?.trim()

  if (!rawUrl || !keyword || !brandName) {
    return NextResponse.json<AuditError>(
      { error: 'url, keyword, and brandName are all required', code: 'INVALID_INPUT' },
      { status: 400 },
    )
  }

  const normalised = normaliseUrl(rawUrl)
  try {
    new URL(normalised)
  } catch {
    return NextResponse.json<AuditError>(
      { error: `"${rawUrl}" is not a valid URL`, code: 'INVALID_URL' },
      { status: 422 },
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json<AuditError>(
      { error: 'Authentication required', code: 'UNAUTHORIZED' },
      { status: 401 },
    )
  }

  try {
    const result = await runFullGeoAudit(normalised, keyword, brandName)

    // Persist to Supabase — non-blocking, doesn't fail the response
    const { error: dbError } = await supabase.from('audit_results').insert({
      url: normalised,
      keyword,
      brand_name: brandName,
      overall_score: result.audit.overall_score,
      visibility_score: result.visibility.visibility_score,
      result,
      user_id: user.id,
    })
    if (dbError) console.error('[GEO] DB write failed:', dbError.message)

    return NextResponse.json<FullAuditResult>(result, { status: 200 })
  } catch (err) {
    if (isGeminiMappedError(err)) {
      console.error('[GEO] Gemini mapped failure:', err)
      return NextResponse.json<AuditError>(
        { error: err.userMessage, code: err.code },
        { status: err.httpStatus },
      )
    }

    console.error('[GEO] Audit failed:', err)
    return NextResponse.json<AuditError>(
      { error: GENERIC_GEMINI_MESSAGE, code: 'GEMINI_ERROR' },
      { status: 502 },
    )
  }
}
