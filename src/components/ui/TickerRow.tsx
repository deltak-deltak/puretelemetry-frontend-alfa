import { Position } from '@/types/api'
import { PLBadge } from './PLBadge'
import { formatCurrency, formatNumber } from '@/lib/utils'

interface TickerRowProps {
  position: Position
  onClick?: () => void
}

export function TickerRow({ position, onClick }: TickerRowProps) {
  const { ticker, total_quantity, avg_buy_price, current_price, unrealized_pl, currency } = position

  const unrealizedPct =
    avg_buy_price && current_price
      ? ((current_price - avg_buy_price) / avg_buy_price) * 100
      : null

  return (
    <div
      className="flex items-center justify-between px-4 py-3 border-b border-border-subtle last:border-0 cursor-pointer hover:bg-deep/50 transition-colors active:bg-deep"
      onClick={onClick}
    >
      {/* Left: ticker + qty */}
      <div className="flex flex-col min-w-0">
        <span className="font-display font-semibold text-base text-text-primary tracking-wide">
          {ticker}
        </span>
        <span className="text-xs text-text-secondary font-body">
          {formatNumber(total_quantity, 4)} ks · avg {formatCurrency(avg_buy_price, currency)}
        </span>
      </div>

      {/* Right: current price + P/L */}
      <div className="flex flex-col items-end shrink-0 ml-3">
        <span className="font-body font-medium text-base text-text-primary tabular-nums">
          {current_price != null ? formatCurrency(current_price, currency) : '—'}
        </span>
        <PLBadge value={unrealized_pl} currency={currency} percent={unrealizedPct} size="sm" />
      </div>
    </div>
  )
}
