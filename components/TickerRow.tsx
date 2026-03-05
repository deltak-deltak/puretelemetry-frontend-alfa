/**
 * TickerRow — single row in positions table
 */

import PLBadge from './PLBadge'

interface TickerRowProps {
  ticker: string
  quantity: number
  avgPrice: number
  currentPrice?: number
  currency: string
  marketValue?: number
  unrealizedPL?: number
  onClick?: () => void
}

const fmt = (v: number, decimals = 2) =>
  v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

export default function TickerRow({
  ticker,
  quantity,
  avgPrice,
  currentPrice,
  currency,
  marketValue,
  unrealizedPL,
  onClick,
}: TickerRowProps) {
  const hasLivePrice = currentPrice !== undefined && currentPrice !== null
  const currencySymbol = currency === 'CZK' ? 'Kč' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$'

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
        transition: 'background 0.15s',
      }}
      className={onClick ? 'hover:bg-white/[0.02] -mx-1 px-1 rounded' : ''}
    >
      {/* Left: ticker + details */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
          <span
            className="number-font"
            style={{ fontSize: 15, color: 'var(--text-primary)', letterSpacing: '0.03em' }}
          >
            {ticker}
          </span>
          <span
            style={{
              fontSize: 10,
              color: 'var(--text-secondary)',
              background: 'rgba(255,255,255,0.06)',
              borderRadius: 3,
              padding: '1px 5px',
              fontFamily: 'Rajdhani',
              letterSpacing: '0.05em',
            }}
          >
            {currency}
          </span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
          {fmt(quantity, quantity % 1 === 0 ? 0 : 2)} ×{' '}
          <span style={{ color: 'var(--text-primary)' }}>{currencySymbol}{fmt(avgPrice)}</span>
          {hasLivePrice && (
            <>
              {' '}→{' '}
              <span style={{ color: 'var(--volt)' }}>{currencySymbol}{fmt(currentPrice!)}</span>
            </>
          )}
        </div>
      </div>

      {/* Right: value + P/L */}
      <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
        {marketValue !== undefined ? (
          <span className="number-font" style={{ fontSize: 15 }}>
            {currencySymbol}{fmt(marketValue)}
          </span>
        ) : (
          <span className="number-font" style={{ fontSize: 15, color: 'var(--text-secondary)' }}>
            {currencySymbol}{fmt(quantity * avgPrice)}
          </span>
        )}
        {unrealizedPL !== undefined && (
          <PLBadge value={unrealizedPL} currency={currency} size="sm" />
        )}
        {!hasLivePrice && (
          <span style={{ fontSize: 10, color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
            NO PRICE
          </span>
        )}
      </div>
    </div>
  )
}
