import { vi } from 'vitest'

const { createClientMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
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

import { dynamic, GET } from '@/app/api/history/route'

function makeSupabase({
  user,
  rows,
  error,
}: {
  user: { id: string } | null
  rows?: unknown[]
  error?: { message: string } | null
}) {
  const limitMock = vi.fn().mockResolvedValue({ data: rows ?? [], error: error ?? null })
  const orderMock = vi.fn().mockReturnValue({ limit: limitMock })
  const selectMock = vi.fn().mockReturnValue({ order: orderMock })

  return {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user } }),
    },
    from: vi.fn().mockReturnValue({
      select: selectMock,
    }),
    _mocks: { selectMock, orderMock, limitMock },
  }
}

describe('GET /api/history', () => {
  it('exports dynamic runtime config', () => {
    expect(dynamic).toBe('force-dynamic')
  })

  it('returns 401 for unauthenticated user', async () => {
    createClientMock.mockResolvedValue(makeSupabase({ user: null }))

    const response = await GET(new Request('http://localhost/api/history'))

    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toMatchObject({ error: 'Unauthorized' })
  })

  it('returns 500 when database query fails', async () => {
    createClientMock.mockResolvedValue(
      makeSupabase({ user: { id: 'u1' }, error: { message: 'db fail' } }),
    )

    const response = await GET(new Request('http://localhost/api/history?limit=10'))

    expect(response.status).toBe(500)
    await expect(response.json()).resolves.toMatchObject({ error: 'db fail' })
  })

  it('returns query results with capped limit', async () => {
    const supabase = makeSupabase({
      user: { id: 'u1' },
      rows: [{ id: '1', keyword: 'crm' }],
    })
    createClientMock.mockResolvedValue(supabase)

    const response = await GET(new Request('http://localhost/api/history?limit=120'))

    expect(response.status).toBe(200)
    await expect(response.json()).resolves.toEqual([{ id: '1', keyword: 'crm' }])

    expect(supabase.from).toHaveBeenCalledWith('audit_results')
    expect(supabase._mocks.selectMock).toHaveBeenCalledWith(
      'id, created_at, url, keyword, brand_name, overall_score, visibility_score, result',
    )
    expect(supabase._mocks.orderMock).toHaveBeenCalledWith('created_at', { ascending: false })
    expect(supabase._mocks.limitMock).toHaveBeenCalledWith(50)
  })
})
