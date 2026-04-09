import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Extra padding on top of default */
  padded?: boolean
  /** Use a slightly more opaque surface */
  elevated?: boolean
}

export function Card({ children, padded, elevated, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border',
        elevated ? 'bg-bg-surface' : 'bg-bg-subtle',
        padded && 'p-6',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('px-5 py-4 border-b border-border', className)} {...props}>
      {children}
    </div>
  )
}

export function CardBody({ children, className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('p-5', className)} {...props}>
      {children}
    </div>
  )
}
