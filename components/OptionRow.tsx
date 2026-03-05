/**
 * OptionRow — single row in options table
 */

import PLBadge from './PLBadge'

interface OptionRowProps {
  ticker: string
  underlying: string
  expiry: string        // ISO date string
  strike: number
  right: string         // 'C' | 'P'
  netQuantity: number
  unrealizedPremium: number
  realizedPL?: number
  dte?: number | null
  isShort: boolean
  currency: string
  status: string        // OPEN | CLOSED | EXPIRED
  onClick?: () => void
}

const fmt = (v: number, d = 2) =>
  v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })

const formatExpiry = (iso: string) => {
  const d = new Date(iso)
  const months = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']
  return `${String(d.getDate()).padStart(2,'0')} ${months[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`
}

const getDteColor = (dte?: number | null) => {
  if (dte === undefined || dte === null) return 'var(--text-secondary)'
  if (dte <= 7) return '#FF4444'
  if (dte <= 21) return '#FFB800'
  return 'var(--text-secondary)'
}

export default function OptionRow({
  underlying,
  expiry,
  strike,
  right,
  netQuantity,
  unrealizedPremium,
  realizedPL,
  dte,
  isShort,
  currency,
  status,
  onClick,
}: OptionRowProps) {
  const isCall = right === 'C'
  const rightColor = isCall ? '#60A5FA' : '#F87171'
  const rightLabel = isCall ? 'CALL' : 'PUT'
  const directionLabel = isShort ? 'SHORT' : 'LONG'
  const directionColor = isShort ? '#00FF87' : '#60A5FA'
  const isOpen = status === 'OPEN'

  return (
    <div
      onClick={onClick}
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr auto',
        gap: 8,
        padding: '12px 0',
        borderBottom: '1px solid var(--border)',
        cursor: onClick ? 'pointer' : 'default',
      }}
      className={onClick ? 'hover:bg-white/[0.02] -mx-1 px-1 rounded' : ''}
    >
      {/* Left: contract details */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3, flexWrap: 'wrap' }}>
          {/* Underlying */}
          <span className="number-font" style={{ fontSize: 15 }}>{underlying}</span>

          {/* Right badge */}
          <span
            style={{
              fontSize: 10,
              color: rightColor,
              background: `${rightColor}18`,
              border: `1px solid ${rightColor}30`,
              borderRadius: 3,
              padding: '1px 5px',
              fontFamily: 'Rajdhani',
              fontWeight: 700,
              letterSpacing: '0.05em',
            }}
          >
            {rightLabel}
          </span>

          {/* Direction */}
          <span
            style={{
              fontSize: 10,
              color: directionColor,
              background: `${directionColor}18`,
              borderRadius: 3,
              padding: '1px 5px',
              fontFamily: 'Rajdhani',
              fontWeight: 700,
              letterSpacing: '0.05em',
            }}
          >
            {directionLabel}
          </span>

          {/* Status if not OPEN */}
          {!isOpen && (
            <span
              style={{
                fontSize: 10,
                color: 'var(--text-secondary)',
                background: 'rgba(255,255,255,0.06)',
                borderRadius: 3,
                padding: '1px 5px',
                fontFamily: 'Rajdhani',
              }}
            >
              {status}
            </span>
          )}
        </div>

        {/* Strike + Expiry + DTE */}
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'Rajdhani', display: 'flex', gap: 8 }}>
          <span style={{ color: 'var(--text-primary)' }}>${fmt(strike, strike % 1 === 0 ? 0 : 1)}</span>
          <span style={{ color: 'var(--text-secondary)' }}>·</span>
          <span style={{ color: 'var(--volt)', letterSpacing: '0.03em' }}>{formatExpiry(expiry)}</span>
          {dte !== undefined && dte !== null && (
            <>
              <span style={{ color: 'var(--text-secondary)' }}>·</span>
              <span style={{ color: getDteColor(dte), fontWeight: 600 }}>{dte}d</span>
            </>
          )}
          <span style={{ color: 'var(--text-secondary)' }}>·</span>
          <span>qty {Math.abs(netQuantity)}</span>
        </div>
      </div>

      {/* Right: P/L */}
      <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
        {isOpen ? (
          <PLBadge value={unrealizedPremium} currency={currency} size="sm" />
        ) : (
          realizedPL !== undefined && (
            <PLBadge value={realizedPL} currency={currency} size="sm" />
          )
        )}
        <span style={{ fontSize: 10, color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
          {isOpen ? 'OPEN P/L' : 'REALIZED'}
        </span>
      </div>
    </div>
  )
}
