import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

const { useAuthMock, useGetHistoryQueryMock } = vi.hoisted(() => ({
  useAuthMock: vi.fn(),
  useGetHistoryQueryMock: vi.fn(),
}))

vi.mock('@/hooks/useAuth', () => ({
  useAuth: useAuthMock,
}))

vi.mock('@/store/api/geoApi', () => ({
  useGetHistoryQuery: useGetHistoryQueryMock,
}))

import { Sidebar } from '@/components/layout/Sidebar'
import type { HistoryItem } from '@/types'

const sampleHistory: HistoryItem[] = [
  {
    id: 'h1',
    created_at: '2026-04-08T00:00:00.000Z',
    url: 'https://example.com',
    keyword: 'crm',
    brand_name: 'Brand',
    overall_score: 83,
    visibility_score: 65,
    result: {} as never,
  },
]

describe('Sidebar', () => {
  it('shows loading spinner while history is loading', () => {
    useAuthMock.mockReturnValue({ user: null, signOut: vi.fn() })
    useGetHistoryQueryMock.mockReturnValue({ data: [], isLoading: true })

    render(<Sidebar onNewAudit={vi.fn()} onSelectHistory={vi.fn()} />)

    expect(document.querySelector('.animate-geo-spin')).toBeInTheDocument()
  })

  it('shows empty state when no audits exist', () => {
    useAuthMock.mockReturnValue({ user: null, signOut: vi.fn() })
    useGetHistoryQueryMock.mockReturnValue({ data: [], isLoading: false })

    render(<Sidebar onNewAudit={vi.fn()} onSelectHistory={vi.fn()} />)

    expect(screen.getByText(/No audits yet/i)).toBeInTheDocument()
  })

  it('handles new audit and history selection in drawer mode', async () => {
    const user = userEvent.setup()
    const onNewAudit = vi.fn()
    const onSelectHistory = vi.fn()
    const onClose = vi.fn()

    useAuthMock.mockReturnValue({ user: null, signOut: vi.fn() })
    useGetHistoryQueryMock.mockReturnValue({ data: sampleHistory, isLoading: false })

    render(
      <Sidebar
        onNewAudit={onNewAudit}
        onSelectHistory={onSelectHistory}
        isDrawerMode
        onClose={onClose}
        activeHistoryId="h1"
      />,
    )

    await user.click(screen.getByRole('button', { name: /new audit/i }))
    expect(onNewAudit).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)

    const historyRow = screen.getByText('crm').closest('[role="button"]')
    expect(historyRow).not.toBeNull()
    await user.click(historyRow as HTMLElement)
    expect(onSelectHistory).toHaveBeenCalledWith(sampleHistory[0])
  })

  it('renders user footer and signs out', async () => {
    const user = userEvent.setup()
    const signOut = vi.fn()

    useAuthMock.mockReturnValue({
      user: {
        email: 'user@example.com',
        user_metadata: { name: 'Jane', avatar_url: 'https://img.example.com/a.png' },
      },
      signOut,
    })
    useGetHistoryQueryMock.mockReturnValue({ data: [], isLoading: false })

    render(<Sidebar onNewAudit={vi.fn()} onSelectHistory={vi.fn()} />)

    expect(screen.getByText('Jane')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Out' }))
    expect(signOut).toHaveBeenCalledTimes(1)
  })
})
