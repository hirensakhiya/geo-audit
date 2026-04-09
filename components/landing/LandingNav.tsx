import { GoogleIcon } from './GoogleIcon'
import { Button } from '@/components/ui/Button'

interface LandingNavProps {
  isMobile: boolean
  onSignIn: () => void
}

export function LandingNav({ isMobile, onSignIn }: LandingNavProps) {
  return (
    <nav
      className="flex items-center justify-between border-b border-border-subtle"
      style={{ padding: isMobile ? '16px 20px' : '20px 40px' }}
    >
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-[15px] font-extrabold text-text-on-accent [background:var(--gradient-accent)]">
          G
        </div>
        <span className="text-base font-extrabold text-text-primary tracking-tight">
          GEO Audit
        </span>
      </div>

      <Button variant="ghost" size="sm" onClick={onSignIn}>
        <GoogleIcon />
        Sign in
      </Button>
    </nav>
  )
}
