import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Drawer } from '@/components/layout/Drawer'
import { MobileHeader } from '@/components/layout/MobileHeader'
import { SidebarHistoryItem } from '@/components/layout/SidebarHistoryItem'
import type { HistoryItem } from '@/types'

describe('layout primitives', () => {
  it('Drawer toggles backdrop/panel visibility and handles close', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    const { rerender } = render(
      <Drawer open={false} onClose={onClose}>
        <div>menu</div>
      </Drawer>,
    )

    expect(screen.getByText('menu').parentElement).toHaveStyle({ transform: 'translateX(-100%)' })

    rerender(
      <Drawer open onClose={onClose}>
        <div>menu</div>
      </Drawer>,
    )

    expect(screen.getByText('menu').parentElement).toHaveStyle({ transform: 'translateX(0)' })
    const backdrop = document.querySelector('[aria-hidden="true"]')
    expect(backdrop).not.toBeNull()
    await user.click(backdrop as Element)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('MobileHeader opens menu when button clicked', async () => {
    const user = userEvent.setup()
    const onMenuOpen = vi.fn()

    render(<MobileHeader onMenuOpen={onMenuOpen} />)
    await user.click(screen.getByRole('button', { name: 'Open menu' }))

    expect(onMenuOpen).toHaveBeenCalledTimes(1)
    expect(screen.getByText('GEO Audit')).toBeInTheDocument()
  })

  it('SidebarHistoryItem handles click and enter key events', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()

    const item: HistoryItem = {
      id: 'h1',
      created_at: '2026-04-08T00:00:00.000Z',
      url: 'https://example.com',
      keyword: 'best crm',
      brand_name: 'Brand',
      overall_score: 81,
      visibility_score: 70,
      result: {} as never,
    }

    render(<SidebarHistoryItem item={item} isActive={false} onClick={onClick} />)

    const row = screen.getByRole('button')
    await user.click(row)
    expect(onClick).toHaveBeenCalledWith(item)

    row.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    expect(onClick).toHaveBeenCalledTimes(2)

    expect(screen.getByText('81')).toBeInTheDocument()
    expect(screen.getByText('best crm')).toBeInTheDocument()
  })
})
