import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

const { useRouterMock, createClientMock, useWindowSizeMock } = vi.hoisted(() => ({
  useRouterMock: vi.fn(),
  createClientMock: vi.fn(),
  useWindowSizeMock: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: useRouterMock,
}))

vi.mock('@/lib/supabase/client', () => ({
  createClient: createClientMock,
}))

vi.mock('@/hooks/useWindowSize', () => ({
  useWindowSize: useWindowSizeMock,
}))

vi.mock('@/components/landing/LandingNav', () => ({
  LandingNav: ({ onSignIn }: { onSignIn: () => void }) => (
    <button onClick={onSignIn}>Nav Sign In</button>
  ),
}))

vi.mock('@/components/landing/HeroSection', () => ({
  HeroSection: ({ onSignIn }: { onSignIn: () => void }) => (
    <button onClick={onSignIn}>Hero Sign In</button>
  ),
}))

vi.mock('@/components/landing/FeatureCard', () => ({
  FeatureCard: ({ title }: { title: string }) => <div data-testid="feature-card">{title}</div>,
}))

import LandingPage from '@/app/page'

describe('LandingPage', () => {
  it('redirects to dashboard when user is already authenticated', async () => {
    const replace = vi.fn()
    useRouterMock.mockReturnValue({ replace })
    useWindowSizeMock.mockReturnValue({ width: 1200, height: 800 })
    createClientMock.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'u1' } } }),
        signInWithOAuth: vi.fn(),
      },
    })

    render(<LandingPage />)

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith('/dashboard')
    })
  })

  it('triggers google oauth sign-in from CTA actions and renders features', async () => {
    const user = userEvent.setup()
    const replace = vi.fn()
    const signInWithOAuth = vi.fn().mockResolvedValue({ data: null, error: null })

    useRouterMock.mockReturnValue({ replace })
    useWindowSizeMock.mockReturnValue({ width: 500, height: 800 })
    createClientMock.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
        signInWithOAuth,
      },
    })

    render(<LandingPage />)

    expect(screen.getAllByTestId('feature-card')).toHaveLength(3)

    await user.click(screen.getByRole('button', { name: 'Nav Sign In' }))
    await user.click(screen.getByRole('button', { name: 'Hero Sign In' }))

    expect(signInWithOAuth).toHaveBeenCalledTimes(2)
    expect(signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    expect(replace).not.toHaveBeenCalled()
  })
})
