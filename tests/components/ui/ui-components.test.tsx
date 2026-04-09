import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ScoreRing } from '@/components/ui/ScoreRing'
import * as UI from '@/components/ui'

describe('ui components', () => {
  it('Button renders and handles click', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()

    render(<Button onClick={onClick}>Run</Button>)
    await user.click(screen.getByRole('button', { name: 'Run' }))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('Button applies variant, size, fullWidth and disabled state', () => {
    render(
      <Button variant="white" size="lg" fullWidth disabled>
        Big
      </Button>,
    )

    const btn = screen.getByRole('button', { name: 'Big' })
    expect(btn).toHaveClass('w-full')
    expect(btn).toHaveClass('text-white-button-text')
    expect(btn).toHaveClass('text-[15px]')
    expect(btn).toBeDisabled()
  })

  it('Badge applies variant and size classes', () => {
    render(
      <Badge variant="danger" size="md">
        high
      </Badge>,
    )

    const badge = screen.getByText('high')
    expect(badge).toHaveClass('text-score-critical')
    expect(badge).toHaveClass('text-[11px]')
  })

  it('Card, CardHeader and CardBody render expected structure', () => {
    render(
      <Card padded elevated data-testid="card">
        <CardHeader>Header</CardHeader>
        <CardBody>Body</CardBody>
      </Card>,
    )

    expect(screen.getByTestId('card')).toHaveClass('p-6')
    expect(screen.getByTestId('card')).toHaveClass('bg-bg-surface')
    expect(screen.getByText('Header')).toHaveClass('border-b')
    expect(screen.getByText('Body')).toHaveClass('p-5')
  })

  it('LoadingSpinner applies size classes', () => {
    const { rerender } = render(<LoadingSpinner size="sm" />)
    expect(document.querySelector('.w-4')).toBeInTheDocument()

    rerender(<LoadingSpinner size="lg" />)
    expect(document.querySelector('.w-12')).toBeInTheDocument()
  })

  it('ScoreRing animates value after delay', () => {
    vi.useFakeTimers()

    render(<ScoreRing score={88} label="GEO" delay={50} />)

    expect(screen.getByText('0')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(200)
    })

    expect(screen.getByText('88')).toBeInTheDocument()
    expect(screen.getByText('GEO')).toBeInTheDocument()

    vi.useRealTimers()
  })

  it('ScoreRing clears timeout on unmount', () => {
    vi.useFakeTimers()
    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout')

    const { unmount } = render(<ScoreRing score={40} delay={1000} />)
    unmount()

    expect(clearTimeoutSpy).toHaveBeenCalledTimes(1)
    vi.useRealTimers()
  })

  it('re-export barrel exposes all ui components', () => {
    expect(UI.Badge).toBeDefined()
    expect(UI.Button).toBeDefined()
    expect(UI.Card).toBeDefined()
    expect(UI.CardHeader).toBeDefined()
    expect(UI.CardBody).toBeDefined()
    expect(UI.ScoreRing).toBeDefined()
    expect(UI.LoadingSpinner).toBeDefined()
  })
})
