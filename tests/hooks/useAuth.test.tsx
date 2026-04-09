import { act, renderHook, waitFor } from '@testing-library/react'
import type { User } from '@supabase/supabase-js'
import { vi } from 'vitest'

const { createClientMock } = vi.hoisted(() => ({
  createClientMock: vi.fn(),
}))

vi.mock('@/lib/supabase/client', () => ({
  createClient: createClientMock,
}))

import { useAuth } from '@/hooks/useAuth'

function createSupabaseAuthMock(initialUser: User | null = null) {
  const subscription = { unsubscribe: vi.fn() }
  let onAuthCb: ((event: string, session: { user: User | null } | null) => void) | null = null

  const supabase = {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: initialUser } }),
      onAuthStateChange: vi.fn().mockImplementation((cb) => {
        onAuthCb = cb
        return { data: { subscription } }
      }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
    },
  }

  return {
    supabase,
    subscription,
    trigger: (user: User | null) => onAuthCb?.('SIGNED_IN', { user }),
  }
}

describe('useAuth', () => {
  it('loads initial user and updates loading state', async () => {
    const user = { id: 'u1', email: 'a@b.com' } as User
    const { supabase } = createSupabaseAuthMock(user)
    createClientMock.mockReturnValue(supabase)

    const { result } = renderHook(() => useAuth())

    expect(result.current.loading).toBe(true)

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.user?.id).toBe('u1')
  })

  it('reacts to auth state changes and unsubscribes on unmount', async () => {
    const { supabase, subscription, trigger } = createSupabaseAuthMock(null)
    createClientMock.mockReturnValue(supabase)

    const { result, unmount } = renderHook(() => useAuth())

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    act(() => {
      trigger({ id: 'u2', email: 'next@user.com' } as User)
    })

    expect(result.current.user?.id).toBe('u2')

    unmount()
    expect(subscription.unsubscribe).toHaveBeenCalledTimes(1)
  })

  it('sets user to null when auth state change has no session user', async () => {
    const { supabase, trigger } = createSupabaseAuthMock({ id: 'u1', email: 'a@b.com' } as User)
    createClientMock.mockReturnValue(supabase)

    const { result } = renderHook(() => useAuth())

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
      expect(result.current.user?.id).toBe('u1')
    })

    act(() => {
      trigger(null)
    })

    expect(result.current.user).toBeNull()
  })

  it('signOut signs out and redirects to root', async () => {
    const { supabase } = createSupabaseAuthMock(null)
    createClientMock.mockReturnValue(supabase)

    const { result } = renderHook(() => useAuth())

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    await act(async () => {
      await result.current.signOut()
    })

    expect(supabase.auth.signOut).toHaveBeenCalledTimes(1)
    expect(window.location.href).toMatch(/\/$/)
  })
})
