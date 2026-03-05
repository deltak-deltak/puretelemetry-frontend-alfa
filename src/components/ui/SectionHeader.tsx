import { ReactNode } from 'react'
import { clsx } from '@/lib/utils'

interface SectionHeaderProps {
  title: string
  subtitle?: string
  action?: ReactNode
  className?: string
}

export function SectionHeader({ title, subtitle, action, className }: SectionHeaderProps) {
  return (
    <div className={clsx('flex items-center justify-between px-4 py-3', className)}>
      <div>
        <h2 className="font-display font-semibold text-lg text-text-primary tracking-wide">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs text-text-secondary font-body mt-0.5">{subtitle}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

interface PageTitleProps {
  title: string
  subtitle?: string
  className?: string
}

export function PageTitle({ title, subtitle, className }: PageTitleProps) {
  return (
    <div className={clsx('px-4 pt-6 pb-2', className)}>
      <h1 className="font-display font-bold text-3xl text-text-primary tracking-tight">
        {title}
        <span className="text-volt">.</span>
      </h1>
      {subtitle && (
        <p className="text-sm text-text-secondary font-body mt-1">{subtitle}</p>
      )}
    </div>
  )
}
