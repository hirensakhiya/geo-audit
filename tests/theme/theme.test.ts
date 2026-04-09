import { darkTheme, defaultTheme, themeToCssVars, themes } from '@/theme'

describe('theme', () => {
  it('exports dark theme as default theme', () => {
    expect(defaultTheme).toBe(darkTheme)
    expect(themes.dark).toBe(darkTheme)
  })

  it('maps theme tokens to css variables', () => {
    const vars = themeToCssVars(darkTheme)

    expect(vars['--color-bg-base']).toBe(darkTheme.colors.bgBase)
    expect(vars['--color-accent']).toBe(darkTheme.colors.accentPrimary)
    expect(vars['--color-text-primary']).toBe(darkTheme.colors.textPrimary)
    expect(vars['--color-score-high']).toBe(darkTheme.colors.scoreHigh)
    expect(vars['--gradient-accent']).toBe(darkTheme.gradients.accentPrimary)
    expect(vars['--gradient-hero-bg']).toBe(darkTheme.gradients.heroBg)
  })

  it('includes complete token set for css variable output', () => {
    const vars = themeToCssVars(darkTheme)
    expect(Object.keys(vars).length).toBe(41)
  })
})
