import { GoogleIcon } from './GoogleIcon'
import { Button } from '@/components/ui/Button'

interface HeroSectionProps {
  isMobile: boolean
  onSignIn: () => void
}

export function HeroSection({ isMobile, onSignIn }: HeroSectionProps) {
  return (
    <section
      className="flex flex-col items-center justify-center text-center animate-geo-fade"
      style={{
        padding: isMobile ? '60px 20px 48px' : '100px 24px 80px',
        background: 'var(--gradient-hero-bg)',
      }}
    >
      {/* Tag line */}
      <div className="inline-block text-[11px] font-bold uppercase tracking-[0.15em] text-accent-secondary bg-accent-surface border border-accent-border px-3.5 py-1.5 rounded-full mb-7">
        Generative Engine Optimization
      </div>

      <h1
        className="font-extrabold leading-[1.1] mb-5 bg-clip-text text-transparent max-w-[700px]"
        style={{
          fontSize: 'clamp(36px, 6vw, 64px)',
          backgroundImage: 'var(--gradient-heading-text)',
        }}
      >
        Can AI find
        <br />
        your brand?
      </h1>

      <p
        className="text-text-muted leading-relaxed max-w-[500px]"
        style={{
          fontSize: isMobile ? 15 : 18,
          marginBottom: isMobile ? 28 : 40,
        }}
      >
        Check your visibility in AI search results, audit your site for GEO readiness, and get an
        actionable strategy to rank in the top 10.
      </p>

      <Button
        size="lg"
        onClick={onSignIn}
        className="shadow-[0_0_40px_var(--color-accent-glow)]"
        style={{ padding: isMobile ? '12px 22px' : undefined, fontSize: isMobile ? 14 : undefined }}
      >
        <GoogleIcon />
        Get started with Google
      </Button>

      <p className="mt-3.5 text-xs text-text-disabled">Free · No credit card required</p>
    </section>
  )
}
