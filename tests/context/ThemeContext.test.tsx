import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider, useTheme } from '@/context/ThemeContext'

function ThemeConsumer() {
  const { themeName, setTheme } = useTheme()
  return (
    <div>
      <span data-testid="theme-name">{themeName}</span>
      <button onClick={() => setTheme('dark')}>Set Dark</button>
    </div>
  )
}

describe('ThemeContext', () => {
  it('provides default context outside provider', () => {
    render(<ThemeConsumer />)
    expect(screen.getByTestId('theme-name')).toHaveTextContent('dark')
  })

  it('default context setTheme is a safe no-op outside provider', async () => {
    const user = userEvent.setup()
    render(<ThemeConsumer />)

    await user.click(screen.getByRole('button', { name: 'Set Dark' }))
    expect(screen.getByTestId('theme-name')).toHaveTextContent('dark')
  })

  it('applies theme css vars and updates context value', async () => {
    const user = userEvent.setup()

    render(
      <ThemeProvider defaultName="dark">
        <ThemeConsumer />
      </ThemeProvider>,
    )

    expect(document.documentElement.style.getPropertyValue('--color-bg-base')).toBe('#08080e')
    expect(screen.getByTestId('theme-name')).toHaveTextContent('dark')

    await user.click(screen.getByRole('button', { name: 'Set Dark' }))
    expect(screen.getByTestId('theme-name')).toHaveTextContent('dark')
  })
})
