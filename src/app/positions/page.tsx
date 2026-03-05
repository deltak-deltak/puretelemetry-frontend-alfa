'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import { positionsApi } from '@/lib/api'
import { Position, PositionListResponse } from '@/types/api'
import { TickerRow } from '@/components/ui/TickerRow'
import { BottomNav } from '@/components/layout/BottomNav'
import { PageTitle } from '@/components/ui/SectionHeader'
import { formatCurrency, clsx } from '@/lib/utils'

export default function PositionsPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [data, setData] = useState<PositionListResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState<'value' | 'pl' | 'ticker'>('value')

  useEffect(() => {
    if (!authLoading) {
      if (!user) { router.push('/auth/login'); return }
      positionsApi.list(1, 100)
        .then(r => setData(r.data))
        .finally(() => setLoading(false))
    }
  }, [user, authLoading, router])

  const sorted = [...(data?.items ?? [])].sort((a, b) => {
    if (sortBy === 'ticker') return a.ticker.localeCompare(b.ticker)
    if (sortBy === 'pl') return (b.unrealized_pl ?? 0) - (a.unrealized_pl ?? 0)
    // default: by market value descending
    return ((b.market_value ?? b.total_quantity * b.avg_buy_price) -
            (a.market_value ?? a.total_quantity * a.avg_buy_price))
  })

  // Group by currency
  const totalByCurrency = (data?.items ?? []).reduce<Record<string, number>>((acc, p) => {
    const val = p.market_value ?? (p.total_quantity * p.avg_buy_price)
    acc[p.currency] = (acc[p.currency] ?? 0) + val
    return acc
  }, {})

  const totalPL = (data?.items ?? []).reduce((sum, p) => sum + (p.unrealized_pl ?? 0), 0)

  return (
    <>
      <div className="pb-nav">
        <PageTitle title="Positions" subtitle={`${data?.total ?? 0} pozic v portfoliu`} />

        {/* Summary bar */}
        {!loading && data && data.total > 0 && (
          <div className="mx-4 mb-4 bg-surface rounded-xl border border-border-subtle p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-text-secondary uppercase tracking-wider font-body mb-1">Tržní hodnota</div>
                {Object.entries(totalByCurrency).map(([ccy, val]) => (
                  <div key={ccy} className="font-display font-bold text-xl text-text-primary">
                    {formatCurrency(val, ccy)}
                  </div>
                ))}
              </div>
              <div className="text-right">
                <div className="text-xs text-text-secondary uppercase tracking-wider font-body mb-1">Unrealized P/L</div>
                <div className={clsx(
                  'font-display font-bold text-xl',
                  totalPL >= 0 ? 'text-pl-pos' : 'text-pl-neg'
                )}>
                  {totalPL >= 0 ? '+' : ''}{formatCurrency(totalPL, 'USD')}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Sort tabs */}
        <div className="flex items-center gap-1 px-4 mb-3">
          {([
            { key: 'value', label: 'Hodnota' },
            { key: 'pl', label: 'P/L' },
            { key: 'ticker', label: 'Ticker' },
          ] as const).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setSortBy(key)}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-xs font-display font-semibold tracking-wide transition-all',
                sortBy === key
                  ? 'bg-volt text-deep'
                  : 'bg-surface text-text-secondary border border-border-subtle hover:border-volt/30'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div className="bg-surface border-y border-border-subtle">
            {[1,2,3,4,5,6,7].map(i => (
              <div key={i} className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
                <div className="flex flex-col gap-1.5">
                  <div className="skeleton h-5 w-16 rounded" />
                  <div className="skeleton h-3 w-28 rounded" />
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <div className="skeleton h-5 w-20 rounded" />
                  <div className="skeleton h-3 w-16 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="flex flex-col items-center py-16 px-8 text-center">
            <p className="text-text-secondary font-body">Žádné pozice. Importuj statement.</p>
          </div>
        ) : (
          <div className="bg-surface border-y border-border-subtle">
            {sorted.map((pos, i) => (
              <div key={pos.id} className="opacity-0 animate-fade-up"
                style={{ animationDelay: `${i * 0.03}s`, animationFillMode: 'forwards' }}>
                <TickerRow position={pos} />
              </div>
            ))}
          </div>
        )}
      </div>
      <BottomNav />
    </>
  )
}
