import { vi } from 'vitest'

const { createServerClientMock, nextMock, redirectMock } = vi.hoisted(() => ({
  createServerClientMock: vi.fn(),
  nextMock: vi.fn(),
  redirectMock: vi.fn(),
}))

vi.mock('@supabase/ssr', () => ({
  createServerClient: createServerClientMock,
}))

vi.mock('next/server', () => ({
  NextResponse: {
    next: nextMock,
    redirect: redirectMock,
  },
}))

import { config, middleware } from '@/middleware'

type MockedResponseWithCookies = {
  cookies: {
    set: ReturnType<typeof vi.fn>
  }
}

function hasMockedCookiesResponse(value: unknown): value is MockedResponseWithCookies {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const maybeWithCookies = value as { cookies?: { set?: unknown } }
  return typeof maybeWithCookies.cookies?.set === 'function'
}

function makeRequest(pathname: string) {
  return {
    nextUrl: { pathname },
    url: `http://localhost${pathname}`,
    headers: new Headers(),
    cookies: {
      getAll: vi.fn().mockReturnValue([]),
      set: vi.fn(),
    },
  }
}

describe('middleware', () => {
  beforeEach(() => {
    nextMock.mockImplementation((init) => ({
      kind: 'next',
      init,
      cookies: { set: vi.fn() },
    }))

    redirectMock.mockImplementation((url) => ({
      kind: 'redirect',
      url: String(url),
    }))
  })

  it('redirects authenticated users from / to /dashboard', async () => {
    createServerClientMock.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'u1' } } }),
      },
    })

    const request = makeRequest('/')
    const result = await middleware(request as never)

    expect(result).toEqual({ kind: 'redirect', url: 'http://localhost/dashboard' })
  })

  it('redirects unauthenticated users from /dashboard to /', async () => {
    createServerClientMock.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
      },
    })

    const request = makeRequest('/dashboard')
    const result = await middleware(request as never)

    expect(result).toEqual({ kind: 'redirect', url: 'http://localhost/' })
  })

  it('returns pass-through response for allowed requests', async () => {
    createServerClientMock.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
      },
    })

    const request = makeRequest('/')
    const result = await middleware(request as never)

    expect(result).toMatchObject({ kind: 'next' })
  })

  it('propagates cookie changes through request and response', async () => {
    createServerClientMock.mockImplementation((_url, _key, opts) => {
      opts.cookies.setAll([{ name: 'sb-token', value: 'abc', options: { path: '/' } }])
      return {
        auth: {
          getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
        },
      }
    })

    const request = makeRequest('/settings')
    const result = await middleware(request as never)
    if (!hasMockedCookiesResponse(result)) {
      throw new Error('Expected middleware to return a mocked response with cookies.set')
    }

    expect(request.cookies.set).toHaveBeenCalledWith('sb-token', 'abc')
    expect(result.cookies.set).toHaveBeenCalledWith('sb-token', 'abc', { path: '/' })
  })

  it('reads existing cookies through middleware adapter', async () => {
    const existingCookies = [{ name: 'sb-access-token', value: 'old' }]
    createServerClientMock.mockImplementation((_url, _key, opts) => {
      expect(opts.cookies.getAll()).toEqual(existingCookies)
      return {
        auth: {
          getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
        },
      }
    })

    const request = makeRequest('/settings')
    request.cookies.getAll.mockReturnValue(existingCookies)

    await middleware(request as never)
    expect(request.cookies.getAll).toHaveBeenCalledTimes(1)
  })

  it('exports matcher config for root and dashboard paths', () => {
    expect(config).toEqual({ matcher: ['/', '/dashboard/:path*'] })
  })
})
