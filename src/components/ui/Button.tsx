import { ButtonHTMLAttributes, ReactNode } from 'react'
import { clsx } from '@/lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  children: ReactNode
  fullWidth?: boolean
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  children,
  fullWidth = false,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center font-display font-semibold tracking-wide transition-all rounded-lg active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed'

  const variants = {
    primary: 'bg-volt text-deep hover:brightness-110 shadow-volt-sm',
    secondary: 'bg-surface border border-border-subtle text-text-primary hover:border-volt/40',
    ghost: 'text-text-secondary hover:text-text-primary hover:bg-surface',
    danger: 'bg-pl-neg/10 border border-pl-neg/30 text-pl-neg hover:bg-pl-neg/20',
  }

  const sizes = {
    sm: 'text-sm px-3 py-1.5 h-8',
    md: 'text-base px-5 py-2.5 h-11',
    lg: 'text-lg px-6 py-3 h-13',
  }

  return (
    <button
      className={clsx(
        base,
        variants[variant],
        sizes[size],
        fullWidth ? 'w-full' : '',
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
          {children}
        </span>
      ) : children}
    </button>
  )
}
