import { vi } from 'vitest'

const { createBrowserClientMock, createServerClientMock, cookiesMock } = vi.hoisted(() => ({
  createBrowserClientMock: vi.fn(),
  createServerClientMock: vi.fn(),
  cookiesMock: vi.fn(),
}))

vi.mock('@supabase/ssr', () => ({
  createBrowserClient: createBrowserClientMock,
  createServerClient: createServerClientMock,
}))

vi.mock('next/headers', () => ({
  cookies: cookiesMock,
}))

import { createClient as createBrowserClient } from '@/lib/supabase/client'
import { createClient as createServerClient } from '@/lib/supabase/server'

describe('supabase client factories', () => {
  it('creates browser client with public env vars', () => {
    createBrowserClient()

    expect(createBrowserClientMock).toHaveBeenCalledWith(
      'https://example.supabase.co',
      'public-anon-key',
    )
  })

  it('creates server client with cookie adapter', async () => {
    const cookieStore = {
      getAll: vi.fn().mockReturnValue([{ name: 'sb-auth', value: 'token' }]),
      set: vi.fn(),
    }

    cookiesMock.mockResolvedValue(cookieStore)
    createServerClientMock.mockReturnValue({ fake: true })

    const client = await createServerClient()

    expect(client).toEqual({ fake: true })
    expect(createServerClientMock).toHaveBeenCalledTimes(1)

    const options = createServerClientMock.mock.calls[0]?.[2] as {
      cookies: {
        getAll: () => unknown
        setAll: (items: Array<{ name: string; value: string; options?: object }>) => void
      }
    }

    expect(options.cookies.getAll()).toEqual([{ name: 'sb-auth', value: 'token' }])

    options.cookies.setAll([{ name: 'a', value: 'b', options: { path: '/' } }])
    expect(cookieStore.set).toHaveBeenCalledWith('a', 'b', { path: '/' })
  })

  it('server cookie setAll does not throw when cookie store set fails', async () => {
    const cookieStore = {
      getAll: vi.fn().mockReturnValue([]),
      set: vi.fn().mockImplementation(() => {
        throw new Error('server component context')
      }),
    }

    cookiesMock.mockResolvedValue(cookieStore)
    createServerClientMock.mockReturnValue({ fake: true })

    await createServerClient()

    const options = createServerClientMock.mock.calls[0]?.[2] as {
      cookies: { setAll: (items: Array<{ name: string; value: string; options?: object }>) => void }
    }

    expect(() => options.cookies.setAll([{ name: 'a', value: 'b' }])).not.toThrow()
  })
})
