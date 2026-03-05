/**
 * PLBadge — colored badge for P/L values
 * Positive = #00FF87, Negative = #FF4444
 */

interface PLBadgeProps {
  value: number
  currency?: string
  showPercent?: boolean
  percentValue?: number
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const formatCurrency = (val: number, currency = 'USD') => {
  const abs = Math.abs(val)
  const formatted = abs >= 1000
    ? (abs / 1000).toFixed(1) + 'k'
    : abs.toFixed(2)
  return `${val >= 0 ? '+' : '-'}${currency === 'CZK' ? 'Kč' : '$'}${formatted}`
}

export default function PLBadge({
  value,
  currency = 'USD',
  showPercent = false,
  percentValue,
  size = 'md',
  className = '',
}: PLBadgeProps) {
  const isPositive = value >= 0
  const color = isPositive ? '#00FF87' : '#FF4444'
  const bg = isPositive ? 'rgba(0,255,135,0.08)' : 'rgba(255,68,68,0.08)'

  const sizeStyles = {
    sm: { fontSize: 11, padding: '2px 6px', borderRadius: 4 },
    md: { fontSize: 13, padding: '3px 8px', borderRadius: 6 },
    lg: { fontSize: 16, padding: '4px 10px', borderRadius: 8 },
  }

  return (
    <span
      className={`inline-flex items-center gap-1 number-font ${className}`}
      style={{
        color,
        background: bg,
        border: `1px solid ${isPositive ? 'rgba(0,255,135,0.15)' : 'rgba(255,68,68,0.15)'}`,
        ...sizeStyles[size],
        whiteSpace: 'nowrap',
      }}
    >
      <span>{formatCurrency(value, currency)}</span>
      {showPercent && percentValue !== undefined && (
        <span style={{ opacity: 0.75, fontSize: sizeStyles[size].fontSize - 1 }}>
          ({percentValue >= 0 ? '+' : ''}{percentValue.toFixed(2)}%)
        </span>
      )}
    </span>
  )
}
