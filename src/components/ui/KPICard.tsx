'use client'

import { ReactNode } from 'react'
import { clsx } from '@/lib/utils'

interface KPICardProps {
  label: string
  value: string
  subValue?: string
  trend?: 'up' | 'down' | 'neutral'
  accent?: boolean
  icon?: ReactNode
  className?: string
  animationDelay?: string
  loading?: boolean
}

export function KPICard({
  label,
  value,
  subValue,
  trend,
  accent = false,
  icon,
  className,
  animationDelay,
  loading = false,
}: KPICardProps) {
  const trendColor =
    trend === 'up' ? 'text-pl-pos' :
    trend === 'down' ? 'text-pl-neg' :
    'text-text-secondary'

  return (
    <div
      className={clsx(
        'rounded-xl p-4 border border-border-subtle bg-surface',
        'opacity-0 animate-fade-up',
        accent && 'border-volt/30',
        className
      )}
      style={{ animationDelay: animationDelay ?? '0s', animationFillMode: 'forwards' }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-text-secondary uppercase tracking-wider font-body">
          {label}
        </span>
        {icon && (
          <span className={clsx('text-xs', accent ? 'text-volt' : 'text-text-secondary')}>
            {icon}
          </span>
        )}
      </div>

      {loading ? (
        <>
          <div className="skeleton h-7 w-32 mb-1" />
          <div className="skeleton h-4 w-20" />
        </>
      ) : (
        <>
          <div
            className={clsx(
              'font-display font-bold text-2xl leading-tight mb-0.5',
              accent ? 'text-volt volt-glow' : 'text-text-primary'
            )}
          >
            {value}
          </div>
          {subValue && (
            <div className={clsx('text-sm font-body', trendColor)}>
              {subValue}
            </div>
          )}
        </>
      )}
    </div>
  )
}
