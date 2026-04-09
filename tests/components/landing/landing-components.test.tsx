import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FeatureCard } from '@/components/landing/FeatureCard'
import { GoogleIcon } from '@/components/landing/GoogleIcon'
import { HeroSection } from '@/components/landing/HeroSection'
import { LandingNav } from '@/components/landing/LandingNav'

describe('landing components', () => {
  it('GoogleIcon renders svg paths', () => {
    const { container } = render(<GoogleIcon />)
    expect(container.querySelector('svg')).toBeInTheDocument()
    expect(container.querySelectorAll('path').length).toBe(4)
  })

  it('FeatureCard renders content and animation delay style', () => {
    const { container } = render(
      <FeatureCard
        icon="✦"
        title="AI Visibility"
        description="Track rankings"
        isMobile={false}
        animationDelay={0.3}
      />,
    )

    expect(screen.getByText('AI Visibility')).toBeInTheDocument()
    expect(screen.getByText('Track rankings')).toBeInTheDocument()
    const card = container.firstElementChild
    expect(card).toHaveStyle({ animationDelay: '0.3s' })
  })

  it('FeatureCard applies mobile padding branch', () => {
    const { container } = render(
      <FeatureCard icon="⊞" title="Mobile Card" description="desc" isMobile animationDelay={0} />,
    )
    expect(container.firstElementChild).toHaveStyle({ padding: '18px 16px' })
  })

  it('LandingNav triggers sign in callback', async () => {
    const user = userEvent.setup()
    const onSignIn = vi.fn()

    render(<LandingNav isMobile={false} onSignIn={onSignIn} />)
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(onSignIn).toHaveBeenCalledTimes(1)
    expect(screen.getByText('GEO Audit')).toBeInTheDocument()
  })

  it('LandingNav uses mobile padding branch', () => {
    render(<LandingNav isMobile onSignIn={vi.fn()} />)
    expect(screen.getByRole('navigation')).toHaveStyle({ padding: '16px 20px' })
  })

  it('HeroSection renders CTA and triggers sign in callback', async () => {
    const user = userEvent.setup()
    const onSignIn = vi.fn()

    render(<HeroSection isMobile onSignIn={onSignIn} />)

    expect(screen.getByRole('heading', { name: /can ai find/i })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /get started with google/i }))

    expect(onSignIn).toHaveBeenCalledTimes(1)
  })

  it('HeroSection desktop branch applies larger spacing', () => {
    render(<HeroSection isMobile={false} onSignIn={vi.fn()} />)
    expect(screen.getByRole('heading', { name: /can ai find/i }).closest('section')).toHaveStyle({
      padding: '100px 24px 80px',
    })
  })
})
