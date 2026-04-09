import { cn } from '@/lib/utils'

type BadgeVariant = 'accent' | 'success' | 'warning' | 'danger' | 'neutral'
type BadgeSize = 'sm' | 'md'

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  size?: BadgeSize
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  accent: 'text-accent-light bg-accent-surface border-accent-border',
  success: 'text-score-high bg-success-surface border-success-border',
  warning: 'text-score-medium bg-warning-surface border-warning-border',
  danger: 'text-score-critical bg-danger-surface border-danger-border',
  neutral: 'text-text-secondary bg-bg-surface border-border',
}

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'text-[9px] px-2 py-0.5',
  md: 'text-[11px] px-2.5 py-1',
}

export function Badge({ children, variant = 'neutral', size = 'sm', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center font-bold uppercase tracking-[0.08em] rounded border whitespace-nowrap',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
    >
      {children}
    </span>
  )
}
