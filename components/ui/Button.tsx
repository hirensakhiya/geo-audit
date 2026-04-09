import { cn } from '@/lib/utils'
import type { ButtonHTMLAttributes } from 'react'

type ButtonVariant = 'primary' | 'ghost' | 'outline' | 'white'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: [
    'text-text-on-accent font-bold',
    '[background:var(--gradient-accent)]',
    'border border-transparent',
    'hover:opacity-85',
  ].join(' '),
  ghost: [
    'text-text-muted font-semibold',
    'bg-bg-surface',
    'border border-border',
    'hover:bg-bg-surface-hover hover:text-text-primary',
  ].join(' '),
  outline: [
    'text-text-secondary font-semibold',
    'bg-transparent',
    'border border-border',
    'hover:bg-bg-surface hover:text-text-primary',
  ].join(' '),
  white: [
    'text-white-button-text font-semibold',
    'bg-white',
    'border border-white-button-border',
    'hover:opacity-90',
  ].join(' '),
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-md',
  md: 'px-4 py-2 text-sm rounded-lg',
  lg: 'px-6 py-3.5 text-[15px] rounded-xl',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
