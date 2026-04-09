import { vi } from 'vitest'

const { runFullGeoAuditMock, createClientMock } = vi.hoisted(() => ({
  runFullGeoAuditMock: vi.fn(),
  createClientMock: vi.fn(),
}))

vi.mock('@/lib/gemini-auditor', () => ({
  runFullGeoAudit: runFullGeoAuditMock,
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: createClientMock,
}))

vi.mock('next/server', () => ({
  NextResponse: {
    json: (body: unknown, init?: ResponseInit) =>
      new Response(JSON.stringify(body), {
        status: init?.status ?? 200,
        headers: { 'content-type': 'application/json' },
      }),
  },
}))

import { dynamic, maxDuration, POST } from '@/app/api/audit/route'

function makeSupabase(userId: string | null, insertError: { message: string } | null = null) {
  return {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: userId ? { id: userId } : null } }),
    },
    from: vi.fn().mockReturnValue({
      insert: vi.fn().mockResolvedValue({ error: insertError }),
    }),
  }
}

function makeMappedGeminiError(
  code: 'GEMINI_RESOURCE_EXHAUSTED' | 'GEMINI_UNAVAILABLE' | 'GEMINI_ERROR',
  httpStatus: 429 | 503 | 502,
  userMessage: string,
) {
  return {
    name: 'GeminiAuditError',
    code,
    httpStatus,
    userMessage,
  }
}

describe('POST /api/audit', () => {
  it('exports runtime config constants', () => {
    expect(dynamic).toBe('force-dynamic')
    expect(maxDuration).toBe(120)
  })

  it('returns 400 for invalid JSON body', async () => {
    const request = new Request('http://localhost/api/audit', {
      method: 'POST',
      body: '{bad-json',
      headers: { 'content-type': 'application/json' },
    })

    const response = await POST(request)
    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toMatchObject({ code: 'INVALID_URL' })
  })

  it('returns 400 when required fields are missing', async () => {
    const request = new Request('http://localhost/api/audit', {
      method: 'POST',
      body: JSON.stringify({ url: '', keyword: 'k' }),
      headers: { 'content-type': 'application/json' },
    })

    const response = await POST(request)
    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toMatchObject({ code: 'INVALID_INPUT' })
  })

  it('returns 422 for invalid URL input', async () => {
    const request = new Request('http://localhost/api/audit', {
      method: 'POST',
      body: JSON.stringify({ url: 'not a url with spaces', keyword: 'k', brandName: 'b' }),
      headers: { 'content-type': 'application/json' },
    })

    const response = await POST(request)
    expect(response.status).toBe(422)
    await expect(response.json()).resolves.toMatchObject({ code: 'INVALID_URL' })
  })

  it('returns 401 for unauthenticated user', async () => {
    createClientMock.mockResolvedValue(makeSupabase(null))

    const request = new Request('http://localhost/api/audit', {
      method: 'POST',
      body: JSON.stringify({ url: 'example.com', keyword: 'k', brandName: 'b' }),
      headers: { 'content-type': 'application/json' },
    })

    const response = await POST(request)
    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toMatchObject({ code: 'UNAUTHORIZED' })
  })

  it('returns 429 for mapped RESOURCE_EXHAUSTED failures', async () => {
    createClientMock.mockResolvedValue(makeSupabase('user-1'))
    runFullGeoAuditMock.mockRejectedValue(
      makeMappedGeminiError(
        'GEMINI_RESOURCE_EXHAUSTED',
        429,
        'Gemini is rate-limited. Please try again after some time.',
      ),
    )

    const request = new Request('http://localhost/api/audit', {
      method: 'POST',
      body: JSON.stringify({ url: 'example.com', keyword: 'k', brandName: 'b' }),
      headers: { 'content-type': 'application/json' },
    })

    const response = await POST(request)
    expect(response.status).toBe(429)
    expect(response.headers.get('content-type')).toBe('application/json')
    await expect(response.json()).resolves.toEqual({
      code: 'GEMINI_RESOURCE_EXHAUSTED',
      error: 'Gemini is rate-limited. Please try again after some time.',
    })
  })

  it('returns 503 for mapped UNAVAILABLE failures', async () => {
    createClientMock.mockResolvedValue(makeSupabase('user-1'))
    runFullGeoAuditMock.mockRejectedValue(
      makeMappedGeminiError(
        'GEMINI_UNAVAILABLE',
        503,
        'Gemini is temporarily unavailable. Please try again after some time.',
      ),
    )

    const request = new Request('http://localhost/api/audit', {
      method: 'POST',
      body: JSON.stringify({ url: 'example.com', keyword: 'k', brandName: 'b' }),
      headers: { 'content-type': 'application/json' },
    })

    const response = await POST(request)
    expect(response.status).toBe(503)
    expect(response.headers.get('content-type')).toBe('application/json')
    await expect(response.json()).resolves.toEqual({
      code: 'GEMINI_UNAVAILABLE',
      error: 'Gemini is temporarily unavailable. Please try again after some time.',
    })
  })

  it('returns generic 502 message and hides raw error details', async () => {
    createClientMock.mockResolvedValue(makeSupabase('user-1'))
    runFullGeoAuditMock.mockRejectedValue(new Error('gemini down with internal details'))

    const request = new Request('http://localhost/api/audit', {
      method: 'POST',
      body: JSON.stringify({ url: 'example.com', keyword: 'k', brandName: 'b' }),
      headers: { 'content-type': 'application/json' },
    })

    const response = await POST(request)
    expect(response.status).toBe(502)
    expect(response.headers.get('content-type')).toBe('application/json')
    const body = (await response.json()) as { code: string; error: string }
    expect(body).toEqual({
      code: 'GEMINI_ERROR',
      error: 'Something went wrong. Please try again after some time or contact admin.',
    })
    expect(body.error).not.toContain('internal details')
  })

  it('falls back to generic 502 for malformed mapped-like errors', async () => {
    createClientMock.mockResolvedValue(makeSupabase('user-1'))
    runFullGeoAuditMock.mockRejectedValue({
      code: 'GEMINI_UNAVAILABLE',
      httpStatus: 503,
      // Missing required userMessage shape.
      userMessage: 123,
    })

    const request = new Request('http://localhost/api/audit', {
      method: 'POST',
      body: JSON.stringify({ url: 'example.com', keyword: 'k', brandName: 'b' }),
      headers: { 'content-type': 'application/json' },
    })

    const response = await POST(request)
    expect(response.status).toBe(502)
    expect(response.headers.get('content-type')).toBe('application/json')
    await expect(response.json()).resolves.toEqual({
      code: 'GEMINI_ERROR',
      error: 'Something went wrong. Please try again after some time or contact admin.',
    })
  })

  it('returns 200 and persists successful audit', async () => {
    const supabase = makeSupabase('user-1')
    createClientMock.mockResolvedValue(supabase)

    runFullGeoAuditMock.mockResolvedValue({
      visibility: { visibility_score: 60 },
      audit: { overall_score: 70 },
      strategy: { timeline_weeks: 12 },
    })

    const request = new Request('http://localhost/api/audit', {
      method: 'POST',
      body: JSON.stringify({ url: 'example.com', keyword: 'k', brandName: 'Brand' }),
      headers: { 'content-type': 'application/json' },
    })

    const response = await POST(request)

    expect(response.status).toBe(200)
    await expect(response.json()).resolves.toMatchObject({
      visibility: { visibility_score: 60 },
      audit: { overall_score: 70 },
    })

    expect(supabase.from).toHaveBeenCalledWith('audit_results')
    const insertMock = supabase.from.mock.results[0]?.value.insert as ReturnType<typeof vi.fn>
    expect(insertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'https://example.com',
        keyword: 'k',
        brand_name: 'Brand',
        user_id: 'user-1',
      }),
    )
  })

  it('still returns 200 when db insert fails', async () => {
    const supabase = makeSupabase('user-1', { message: 'db failed' })
    createClientMock.mockResolvedValue(supabase)
    runFullGeoAuditMock.mockResolvedValue({
      visibility: { visibility_score: 10 },
      audit: { overall_score: 20 },
      strategy: { timeline_weeks: 8 },
    })

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    const request = new Request('http://localhost/api/audit', {
      method: 'POST',
      body: JSON.stringify({ url: 'example.com', keyword: 'k', brandName: 'Brand' }),
      headers: { 'content-type': 'application/json' },
    })

    const response = await POST(request)
    expect(response.status).toBe(200)
    expect(errorSpy).toHaveBeenCalledWith('[GEO] DB write failed:', 'db failed')
  })
})
