import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

const { useWindowSizeMock } = vi.hoisted(() => ({
  useWindowSizeMock: vi.fn(),
}))

vi.mock('@/hooks/useWindowSize', () => ({
  useWindowSize: useWindowSizeMock,
}))

vi.mock('@/components/layout/Sidebar', () => ({
  Sidebar: ({ isDrawerMode, onClose }: { isDrawerMode?: boolean; onClose?: () => void }) => (
    <div data-testid={isDrawerMode ? 'sidebar-drawer' : 'sidebar-desktop'}>
      Sidebar
      {isDrawerMode && onClose && <button onClick={onClose}>Close From Sidebar</button>}
    </div>
  ),
}))

vi.mock('@/components/layout/Drawer', () => ({
  Drawer: ({
    open,
    onClose,
    children,
  }: {
    open: boolean
    onClose: () => void
    children: React.ReactNode
  }) => (
    <div data-testid="drawer" data-open={open ? 'true' : 'false'}>
      <button onClick={onClose}>Close Drawer</button>
      {children}
    </div>
  ),
}))

vi.mock('@/components/layout/MobileHeader', () => ({
  MobileHeader: ({ onMenuOpen }: { onMenuOpen: () => void }) => (
    <button onClick={onMenuOpen}>Open Mobile Menu</button>
  ),
}))

import { AppShell } from '@/components/layout/AppShell'

describe('AppShell', () => {
  const baseProps = {
    onNewAudit: vi.fn(),
    onSelectHistory: vi.fn(),
    activeHistoryId: null,
  }

  it('renders desktop sidebar on large screens', () => {
    useWindowSizeMock.mockReturnValue({ width: 1400, height: 900 })

    render(<AppShell {...baseProps}>Main</AppShell>)

    expect(screen.getByTestId('sidebar-desktop')).toBeInTheDocument()
    expect(screen.queryByTestId('drawer')).not.toBeInTheDocument()
    expect(screen.queryByText('Open Mobile Menu')).not.toBeInTheDocument()
  })

  it('renders mobile drawer and opens it from header action', async () => {
    const user = userEvent.setup()
    useWindowSizeMock.mockReturnValue({ width: 480, height: 800 })

    render(<AppShell {...baseProps}>Main</AppShell>)

    const drawer = screen.getByTestId('drawer')
    expect(drawer).toHaveAttribute('data-open', 'false')

    await user.click(screen.getByRole('button', { name: 'Open Mobile Menu' }))
    expect(screen.getByTestId('drawer')).toHaveAttribute('data-open', 'true')
    expect(screen.getByTestId('sidebar-drawer')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Close Drawer' }))
    expect(screen.getByTestId('drawer')).toHaveAttribute('data-open', 'false')

    await user.click(screen.getByRole('button', { name: 'Open Mobile Menu' }))
    await user.click(screen.getByRole('button', { name: 'Close From Sidebar' }))
    expect(screen.getByTestId('drawer')).toHaveAttribute('data-open', 'false')
  })
})
