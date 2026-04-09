import { vi } from 'vitest'

const { createClientMock, redirectMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
  redirectMock: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: createClientMock,
}))

vi.mock('next/server', () => ({
  NextResponse: {
    redirect: redirectMock,
  },
}))

import { GET } from '@/app/auth/callback/route'

describe('GET /auth/callback', () => {
  it('exchanges code for session when code param exists', async () => {
    const exchangeCodeForSession = vi.fn().mockResolvedValue({})
    createClientMock.mockResolvedValue({ auth: { exchangeCodeForSession } })
    redirectMock.mockReturnValue(new Response(null, { status: 307 }))

    const response = await GET(new Request('http://localhost/auth/callback?code=abc'))

    expect(createClientMock).toHaveBeenCalledTimes(1)
    expect(exchangeCodeForSession).toHaveBeenCalledWith('abc')
    expect(redirectMock).toHaveBeenCalledWith('http://localhost/dashboard')
    expect(response.status).toBe(307)
  })

  it('redirects without session exchange when no code provided', async () => {
    redirectMock.mockReturnValue(new Response(null, { status: 307 }))

    const response = await GET(new Request('http://localhost/auth/callback'))

    expect(createClientMock).not.toHaveBeenCalled()
    expect(redirectMock).toHaveBeenCalledWith('http://localhost/dashboard')
    expect(response.status).toBe(307)
  })
})
