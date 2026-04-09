import { renderToStaticMarkup } from 'react-dom/server'
import RootLayout, { metadata } from '@/app/layout'

vi.mock('@/context/ThemeContext', () => ({
  ThemeProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="theme-provider">{children}</div>
  ),
}))

vi.mock('@/store/provider', () => ({
  ReduxProvider: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="redux-provider">{children}</div>
  ),
}))

describe('app/layout', () => {
  it('exports expected metadata', () => {
    expect(metadata.title).toBe('GEO Audit — AI Visibility Checker')
  })

  it('wraps children with theme and redux providers', () => {
    const markup = renderToStaticMarkup(
      <RootLayout>
        <div>Page Content</div>
      </RootLayout>,
    )

    expect(markup).toContain('data-testid="theme-provider"')
    expect(markup).toContain('data-testid="redux-provider"')
    expect(markup).toContain('Page Content')
  })
})
