import { OptionContract } from '@/types/api'
import { PLBadge } from './PLBadge'
import { formatCurrency, formatDate, dteColor, optionLabel, optionRightColor, clsx } from '@/lib/utils'

interface OptionRowProps {
  contract: OptionContract
  onClick?: () => void
}

export function OptionRow({ contract, onClick }: OptionRowProps) {
  const {
    underlying,
    expiry,
    strike,
    right,
    is_short,
    unrealized_premium,
    realized_pl,
    status,
    dte,
    currency,
    open_quantity,
  } = contract

  const isOpen = status === 'OPEN'
  const plValue = isOpen ? unrealized_premium : realized_pl

  return (
    <div
      className="flex items-center justify-between px-4 py-3 border-b border-border-subtle last:border-0 cursor-pointer hover:bg-deep/50 transition-colors active:bg-deep"
      onClick={onClick}
    >
      {/* Left: underlying + contract details */}
      <div className="flex flex-col min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-display font-semibold text-base text-text-primary">
            {underlying}
          </span>
          <span className={clsx('text-xs font-semibold', optionRightColor(right))}>
            {optionLabel(right)}
          </span>
          <span className={clsx('text-xs font-medium px-1.5 py-0.5 rounded bg-deep', is_short ? 'text-orange-400' : 'text-blue-400')}>
            {is_short ? 'SHORT' : 'LONG'}
          </span>
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-text-secondary font-body">
            Strike {formatCurrency(strike, currency, false)} · {formatDate(expiry, 'd MMM yyyy')}
          </span>
          {dte != null && isOpen && (
            <span className={clsx('text-xs font-medium', dteColor(dte))}>
              {dte}d
            </span>
          )}
          {!isOpen && (
            <span className="text-xs text-text-secondary bg-deep px-1.5 py-0.5 rounded">
              {status}
            </span>
          )}
        </div>
        <span className="text-xs text-text-secondary font-body mt-0.5">
          {Math.abs(open_quantity)} contracts
        </span>
      </div>

      {/* Right: P/L */}
      <div className="flex flex-col items-end shrink-0 ml-3">
        <PLBadge value={plValue} currency={currency} size="md" />
        <span className="text-xs text-text-secondary mt-0.5">
          {isOpen ? 'open premium' : 'realized P/L'}
        </span>
      </div>
    </div>
  )
}
