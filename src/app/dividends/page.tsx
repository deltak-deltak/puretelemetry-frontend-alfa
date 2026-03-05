'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import { dividendsApi } from '@/lib/api'
import { DividendSummary } from '@/types/api'
import { BottomNav } from '@/components/layout/BottomNav'
import { PageTitle } from '@/components/ui/SectionHeader'
import { formatCurrency, clsx } from '@/lib/utils'

export default function DividendsPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [data, setData] = useState<DividendSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'ticker' | 'month'>('month')

  useEffect(() => {
    if (!authLoading) {
      if (!user) { router.push('/auth/login'); return }
      dividendsApi.summary()
        .then(r => setData(r.data))
        .catch(() => setData(null))
        .finally(() => setLoading(false))
    }
  }, [user, authLoading, router])

  const totalNetUSD = data?.totals_by_currency?.['USD']?.net ?? 0
  const totalGrossUSD = data?.totals_by_currency?.['USD']?.gross ?? 0
  const totalTaxUSD = data?.totals_by_currency?.['USD']?.tax ?? 0

  return (
    <>
      <div className="pb-nav">
        <PageTitle title="Dividendy" subtitle="Gross · Tax · Net přehled" />

        {/* Summary cards */}
        {!loading && data && (
          <div className="grid grid-cols-3 gap-2 px-4 mb-5">
            {[
              { label: 'Gross', value: formatCurrency(totalGrossUSD, 'USD'), color: 'text-text-primary' },
              { label: 'Daň (WHT)', value: formatCurrency(totalTaxUSD, 'USD'), color: 'text-pl-neg' },
              { label: 'Net', value: formatCurrency(totalNetUSD, 'USD'), color: 'text-pl-pos' },
            ].map((card, i) => (
              <div key={card.label} className={clsx(
                'bg-surface rounded-xl border border-border-subtle p-3 text-center opacity-0 animate-fade-up'
              )} style={{ animationDelay: `${i * 0.05}s`, animationFillMode: 'forwards' }}>
                <div className={clsx('font-display font-bold text-base', card.color)}>{card.value}</div>
                <div className="text-xs text-text-secondary font-body mt-0.5">{card.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* View toggle */}
        <div className="flex gap-1 px-4 mb-3">
          {(['month', 'ticker'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={clsx(
                'px-4 py-1.5 rounded-lg text-sm font-display font-semibold tracking-wide transition-all',
                view === v
                  ? 'bg-volt text-deep'
                  : 'bg-surface text-text-secondary border border-border-subtle'
              )}
            >
              {v === 'month' ? 'Měsíce' : 'Ticker'}
            </button>
          ))}
        </div>

        {/* By month */}
        {view === 'month' && (
          <div className="bg-surface border-y border-border-subtle">
            {loading ? (
              [1,2,3,4,5].map(i => (
                <div key={i} className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
                  <div className="skeleton h-4 w-16 rounded" />
                  <div className="skeleton h-4 w-24 rounded" />
                </div>
              ))
            ) : !data || data.by_month.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-text-secondary font-body text-sm">Žádné dividendy</p>
              </div>
            ) : (
              data.by_month.map((m, i) => (
                <div key={m.month} className={clsx(
                  'flex items-center justify-between px-4 py-3 border-b border-border-subtle last:border-0 opacity-0 animate-fade-up'
                )} style={{ animationDelay: `${i * 0.03}s`, animationFillMode: 'forwards' }}>
                  <div>
                    <div className="font-display font-semibold text-sm text-text-primary">{m.month}</div>
                    <div className="text-xs text-text-secondary font-body">
                      daň: {formatCurrency(m.withholding_tax_amount, m.currency)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-body font-medium text-sm text-pl-pos">
                      {formatCurrency(m.net_amount, m.currency)}
                    </div>
                    <div className="text-xs text-text-secondary font-body">
                      gross: {formatCurrency(m.gross_amount, m.currency)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* By ticker */}
        {view === 'ticker' && (
          <div className="bg-surface border-y border-border-subtle">
            {loading ? (
              [1,2,3,4].map(i => (
                <div key={i} className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
                  <div className="skeleton h-4 w-16 rounded" />
                  <div className="skeleton h-4 w-24 rounded" />
                </div>
              ))
            ) : !data || data.by_ticker.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-text-secondary font-body text-sm">Žádné dividendy</p>
              </div>
            ) : (
              data.by_ticker
                .sort((a, b) => b.net_amount - a.net_amount)
                .map((t, i) => (
                  <div key={t.ticker} className={clsx(
                    'flex items-center justify-between px-4 py-3 border-b border-border-subtle last:border-0 opacity-0 animate-fade-up'
                  )} style={{ animationDelay: `${i * 0.03}s`, animationFillMode: 'forwards' }}>
                    <div>
                      <div className="font-display font-semibold text-base text-text-primary">{t.ticker}</div>
                      <div className="text-xs text-text-secondary font-body">{t.count}× výplata</div>
                    </div>
                    <div className="text-right">
                      <div className="font-body font-medium text-sm text-pl-pos">
                        {formatCurrency(t.net_amount, t.currency)}
                      </div>
                      <div className="text-xs text-text-secondary font-body">
                        gross: {formatCurrency(t.gross_amount, t.currency)}
                      </div>
                    </div>
                  </div>
                ))
            )}
          </div>
        )}
      </div>
      <BottomNav />
    </>
  )
}
