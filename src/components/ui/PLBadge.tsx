import { plClass, formatPL, formatPercent } from '@/lib/utils'
import { clsx } from '@/lib/utils'

interface PLBadgeProps {
  value: number | null
  currency?: string
  percent?: number | null
  size?: 'sm' | 'md' | 'lg'
  className?: string
  showSign?: boolean
}

export function PLBadge({
  value,
  currency = 'USD',
  percent,
  size = 'md',
  className,
}: PLBadgeProps) {
  const colorClass = plClass(value)
  const sizeClass = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-lg font-semibold' : 'text-sm font-medium'

  if (value == null) return <span className="text-text-secondary text-sm">—</span>

  return (
    <span className={clsx('font-body tabular-nums', colorClass, sizeClass, className)}>
      {formatPL(value, currency)}
      {percent != null && (
        <span className="ml-1 opacity-75 text-xs">
          ({formatPercent(percent)})
        </span>
      )}
    </span>
  )
}
