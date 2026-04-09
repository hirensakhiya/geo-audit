import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CategoryCard } from '@/components/audit/CategoryCard'
import { LoadingState } from '@/components/audit/LoadingState'

describe('CategoryCard', () => {
  const category = {
    id: 'structure',
    label: 'Structure',
    icon: '⊞',
    description: 'Layout quality',
  }

  const data = {
    score: 72,
    findings: ['Missing H2 sections'],
    improvements: [
      { title: 'Add H2s', description: 'Break content into sections', priority: 'high' as const },
    ],
  }

  it('renders collapsed by default and expands on click/enter', async () => {
    const user = userEvent.setup()
    render(<CategoryCard category={category} data={data} />)

    expect(screen.queryByText('Findings')).not.toBeInTheDocument()

    const header = screen.getByRole('button')
    await user.click(header)

    expect(screen.getByText('Findings')).toBeInTheDocument()
    expect(screen.getByText('Improvements')).toBeInTheDocument()
    expect(screen.getByText('Add H2s')).toBeInTheDocument()

    header.focus()
    await user.keyboard('{Enter}')
    expect(screen.queryByText('Findings')).not.toBeInTheDocument()
  })

  it('renders medium and low priority improvements with matching badges', async () => {
    const user = userEvent.setup()
    render(
      <CategoryCard
        category={category}
        data={{
          score: 40,
          findings: [],
          improvements: [
            { title: 'Medium task', description: 'Do this next', priority: 'medium' },
            { title: 'Low task', description: 'Do this later', priority: 'low' },
          ],
        }}
      />,
    )

    await user.click(screen.getByRole('button'))
    expect(screen.getByText('Medium task')).toBeInTheDocument()
    expect(screen.getByText('Low task')).toBeInTheDocument()
    expect(screen.getByText('medium')).toBeInTheDocument()
    expect(screen.getByText('low')).toBeInTheDocument()
  })
})

describe('LoadingState', () => {
  it('cycles through status messages with interval timer', () => {
    vi.useFakeTimers()

    render(<LoadingState />)
    expect(screen.getByText('Searching AI engines for your keyword...')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(3500)
    })

    expect(screen.getByText('Checking brand visibility in results...')).toBeInTheDocument()

    vi.useRealTimers()
  })

  it('cleans up interval on unmount', () => {
    vi.useFakeTimers()
    const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval')

    const { unmount } = render(<LoadingState />)
    unmount()

    expect(clearIntervalSpy).toHaveBeenCalledTimes(1)
    vi.useRealTimers()
  })
})
