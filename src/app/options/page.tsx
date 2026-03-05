'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import { optionsApi } from '@/lib/api'
import { OptionContract, OpenOptionsResponse, ClosedOptionsPLResponse, ExpiringOptionsResponse } from '@/types/api'
import { OptionRow } from '@/components/ui/OptionRow'
import { BottomNav } from '@/components/layout/BottomNav'
import { PageTitle } from '@/components/ui/SectionHeader'
import { PLBadge } from '@/components/ui/PLBadge'
import { formatCurrency, formatDate, dteColor, clsx, optionLabel, optionRightColor } from '@/lib/utils'

type Tab = 'open' | 'expiring' | 'closed'

export default function OptionsPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('open')
  const [openData, setOpenData] = useState<OpenOptionsResponse | null>(null)
  const [closedData, setClosedData] = useState<ClosedOptionsPLResponse | null>(null)
  const [expiringData, setExpiringData] = useState<ExpiringOptionsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedContract, setSelectedContract] = useState<OptionContract | null>(null)

  useEffect(() => {
    if (!authLoading) {
      if (!user) { router.push('/auth/login'); return }
      Promise.allSettled([
        optionsApi.open(),
        optionsApi.closedPl(),
        optionsApi.expiring(30),
      ]).then(([o, c, e]) => {
        if (o.status === 'fulfilled') setOpenData(o.value.data)
        if (c.status === 'fulfilled') setClosedData(c.value.data)
        if (e.status === 'fulfilled') setExpiringData(e.value.data)
      }).finally(() => setLoading(false))
    }
  }, [user, authLoading, router])

  const tabs = [
    { key: 'open' as Tab, label: 'Otevřené', count: openData?.total },
    { key: 'expiring' as Tab, label: 'Expirace', count: expiringData?.total, urgent: (expiringData?.items.filter(c => (c.dte ?? 999) <= 7).length ?? 0) > 0 },
    { key: 'closed' as Tab, label: 'Uzavřené', count: closedData?.total },
  ]

  const groupedOpen = (openData?.items ?? []).reduce<Record<string, OptionContract[]>>((acc, c) => {
    const key = c.underlying
    acc[key] = [...(acc[key] ?? []), c]
    return acc
  }, {})

  return (
    <>
      <div className="pb-nav">
        <PageTitle title="Options" subtitle="Tvůj options tracking moat" />

        {/* Summary strip */}
        {!loading && openData && (
          <div className="flex gap-2 px-4 mb-4 overflow-x-auto pb-1">
            <div className="shrink-0 bg-surface rounded-xl border border-border-subtle px-4 py-3 min-w-[140px]">
              <div className="text-xs text-text-secondary font-body mb-1">Open Premium</div>
              <PLBadge value={openData.total_open_premium} currency="USD" size="md" />
            </div>
            <div className="shrink-0 bg-surface rounded-xl border border-border-subtle px-4 py-3 min-w-[120px]">
              <div className="text-xs text-text-secondary font-body mb-1">Short</div>
              <div className="font-display font-bold text-xl text-orange-400">{openData.short_count}</div>
            </div>
            <div className="shrink-0 bg-surface rounded-xl border border-border-subtle px-4 py-3 min-w-[120px]">
              <div className="text-xs text-text-secondary font-body mb-1">Long</div>
              <div className="font-display font-bold text-xl text-blue-400">{openData.long_count}</div>
            </div>
            {closedData && (
              <div className="shrink-0 bg-surface rounded-xl border border-border-subtle px-4 py-3 min-w-[140px]">
                <div className="text-xs text-text-secondary font-body mb-1">Realized P/L</div>
                <PLBadge value={closedData.total_realized_pl} currency="USD" size="md" />
              </div>
            )}
          </div>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-1 px-4 mb-3 border-b border-border-subtle pb-3">
          {tabs.map(({ key, label, count, urgent }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={clsx(
                'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-display font-semibold tracking-wide transition-all',
                tab === key
                  ? 'bg-volt text-deep'
                  : 'text-text-secondary hover:text-text-primary'
              )}
            >
              {label}
              {count != null && count > 0 && (
                <span className={clsx(
                  'text-xs rounded-full px-1.5 py-0.5 min-w-[18px] text-center',
                  tab === key ? 'bg-deep/30 text-deep' : urgent ? 'bg-pl-neg/20 text-pl-neg' : 'bg-surface text-text-secondary'
                )}>
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Open positions grouped by underlying */}
        {tab === 'open' && (
          <div>
            {loading ? (
              <div className="space-y-1 px-4">
                {[1,2,3].map(i => <div key={i} className="skeleton h-20 rounded-xl" />)}
              </div>
            ) : Object.keys(groupedOpen).length === 0 ? (
              <EmptyOptions label="Žádné otevřené opce" />
            ) : (
              Object.entries(groupedOpen).map(([underlying, contracts]) => (
                <div key={underlying} className="mb-2">
                  <div className="flex items-center gap-2 px-4 py-2">
                    <span className="font-display font-bold text-base text-text-primary">{underlying}</span>
                    <span className="text-xs text-text-secondary font-body">{contracts.length} kontraktů</span>
                  </div>
                  <div className="bg-surface border-y border-border-subtle">
                    {contracts.map((c, i) => (
                      <div key={c.ticker} className="opacity-0 animate-fade-up"
                        style={{ animationDelay: `${i * 0.04}s`, animationFillMode: 'forwards' }}>
                        <OptionRow contract={c} onClick={() => setSelectedContract(c)} />
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Expiring */}
        {tab === 'expiring' && (
          <div>
            {loading ? (
              <div className="space-y-1 px-4">
                {[1,2,3].map(i => <div key={i} className="skeleton h-20 rounded-xl" />)}
              </div>
            ) : !expiringData || expiringData.items.length === 0 ? (
              <EmptyOptions label="Nic neexpiruje do 30 dní" />
            ) : (
              <div className="bg-surface border-y border-border-subtle">
                {expiringData.items
                  .sort((a, b) => (a.dte ?? 999) - (b.dte ?? 999))
                  .map((c, i) => (
                    <div key={c.ticker} className="opacity-0 animate-fade-up"
                      style={{ animationDelay: `${i * 0.04}s`, animationFillMode: 'forwards' }}>
                      <OptionRow contract={c} onClick={() => setSelectedContract(c)} />
                    </div>
                  ))
                }
              </div>
            )}
          </div>
        )}

        {/* Closed P/L */}
        {tab === 'closed' && (
          <div>
            {loading ? (
              <div className="space-y-1 px-4">
                {[1,2,3].map(i => <div key={i} className="skeleton h-20 rounded-xl" />)}
              </div>
            ) : !closedData || closedData.items.length === 0 ? (
              <EmptyOptions label="Žádné uzavřené opce" />
            ) : (
              <div className="bg-surface border-y border-border-subtle">
                {closedData.items.map((c, i) => (
                  <div key={c.ticker} className="opacity-0 animate-fade-up"
                    style={{ animationDelay: `${i * 0.04}s`, animationFillMode: 'forwards' }}>
                    <OptionRow contract={c} onClick={() => setSelectedContract(c)} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Contract detail modal */}
      {selectedContract && (
        <ContractDetail contract={selectedContract} onClose={() => setSelectedContract(null)} />
      )}

      <BottomNav />
    </>
  )
}

function EmptyOptions({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center py-16 text-center px-8">
      <div className="text-4xl mb-3">🎯</div>
      <p className="text-text-secondary font-body">{label}</p>
    </div>
  )
}

function ContractDetail({ contract, onClose }: { contract: OptionContract; onClose: () => void }) {
  const c = contract
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-50 max-w-lg mx-auto bg-deep rounded-t-2xl border-t border-border-subtle p-5 animate-fade-up">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-display font-bold text-2xl text-text-primary">{c.underlying}</span>
              <span className={clsx('text-sm font-semibold', optionRightColor(c.right))}>{optionLabel(c.right)}</span>
              <span className={clsx('text-xs px-1.5 py-0.5 rounded bg-surface', c.is_short ? 'text-orange-400' : 'text-blue-400')}>
                {c.is_short ? 'SHORT' : 'LONG'}
              </span>
            </div>
            <div className="text-sm text-text-secondary font-body">
              Strike {formatCurrency(c.strike, c.currency)} · Expiry {formatDate(c.expiry, 'd MMM yyyy')}
              {c.dte != null && <span className={clsx('ml-2 font-semibold', dteColor(c.dte))}>{c.dte}d</span>}
            </div>
          </div>
          <button onClick={onClose} className="text-text-secondary hover:text-text-primary p-1">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* P/L details */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-surface rounded-xl p-3 border border-border-subtle">
            <div className="text-xs text-text-secondary font-body mb-1">Open Premium</div>
            <PLBadge value={c.unrealized_premium} currency={c.currency} size="md" />
          </div>
          <div className="bg-surface rounded-xl p-3 border border-border-subtle">
            <div className="text-xs text-text-secondary font-body mb-1">Realized P/L</div>
            <PLBadge value={c.realized_pl} currency={c.currency} size="md" />
          </div>
        </div>

        {/* Meta */}
        <div className="flex flex-wrap gap-3 text-xs text-text-secondary font-body">
          <span>Qty: <strong className="text-text-primary">{c.open_quantity}</strong></span>
          <span>Multiplier: <strong className="text-text-primary">{c.multiplier}</strong></span>
          <span>Status: <strong className="text-text-primary">{c.status}</strong></span>
          {c.first_trade_date && <span>První trade: <strong className="text-text-primary">{formatDate(c.first_trade_date)}</strong></span>}
        </div>
      </div>
    </>
  )
}
