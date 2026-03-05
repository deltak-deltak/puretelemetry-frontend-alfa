'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth'
import { dashboardApi, optionsApi } from '@/lib/api'
import { DashboardResponse, OptionsSummaryResponse } from '@/types/api'
import { KPICard } from '@/components/ui/KPICard'
import { PLBadge } from '@/components/ui/PLBadge'
import { BottomNav } from '@/components/layout/BottomNav'
import { HamburgerMenu } from '@/components/layout/HamburgerMenu'
import { formatCurrency, formatDate, dteColor, clsx, optionLabel, optionRightColor } from '@/lib/utils'

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [optSummary, setOptSummary] = useState<OptionsSummaryResponse | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      const [dashRes, optRes] = await Promise.allSettled([
        dashboardApi.get(),
        optionsApi.summary(),
      ])
      if (dashRes.status === 'fulfilled') setData(dashRes.value.data)
      if (optRes.status === 'fulfilled') setOptSummary(optRes.value.data)
    } catch {
      // handle silently — show empty state
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/login')
        return
      }
      fetchData()
    }
  }, [user, authLoading, router, fetchData])

  if (authLoading || loading) return <DashboardSkeleton />

  const stats = data?.stats
  const usdCost = stats?.total_cost_by_currency?.['USD'] ?? 0
  const czkCost = stats?.total_cost_by_currency?.['CZK'] ?? 0

  return (
    <>
      <div className="pb-nav">
        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-12 pb-2">
          <div>
            <div className="font-display font-bold text-2xl text-text-primary tracking-tight">
              Pure<span className="text-volt">Telemetry</span>
            </div>
            <div className="text-xs text-text-secondary font-body">
              {formatDate(stats?.last_trade_at ?? null, 'd. M. yyyy')} · posl. obchod
            </div>
          </div>
          <button
            onClick={() => setMenuOpen(true)}
            className="w-10 h-10 rounded-xl bg-surface border border-border-subtle flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>
            </svg>
          </button>
        </div>

        {/* Total Value — hero KPI */}
        <div className="px-4 py-4">
          <div className="bg-surface rounded-2xl border border-volt/20 p-5 relative overflow-hidden shadow-volt">
            <div className="absolute inset-0 bg-gradient-to-br from-volt/5 to-transparent pointer-events-none" />
            <div className="relative">
              <div className="text-xs text-text-secondary uppercase tracking-widest font-body mb-2">
                Total Portfolio Value
              </div>
              <div className="font-display font-bold text-4xl text-volt volt-glow leading-none">
                {formatCurrency(usdCost, 'USD')}
              </div>
              {czkCost > 0 && (
                <div className="font-display font-semibold text-xl text-text-secondary mt-1">
                  ≈ {formatCurrency(czkCost, 'CZK')}
                </div>
              )}
              <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border-subtle">
                <div className="text-xs text-text-secondary font-body">
                  <span className="text-text-primary font-medium">{stats?.positions_count ?? 0}</span> pozic
                </div>
                <div className="text-xs text-text-secondary font-body">
                  <span className="text-text-primary font-medium">{stats?.transactions_count ?? 0}</span> transakcí
                </div>
                <div className="text-xs text-text-secondary font-body">
                  <span className="text-text-primary font-medium">{stats?.statements_count ?? 0}</span> importů
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Options summary KPIs */}
        {optSummary && (
          <div className="grid grid-cols-2 gap-3 px-4 mb-4">
            <KPICard
              label="Otevřené prémium"
              value={formatCurrency(optSummary.total_open_premium, 'USD')}
              subValue={`${optSummary.open_contracts_count} kontraktů`}
              trend={optSummary.total_open_premium >= 0 ? 'up' : 'down'}
              animationDelay="0.1s"
            />
            <KPICard
              label="Realized P/L"
              value={formatCurrency(optSummary.total_realized_pl, 'USD')}
              subValue={`${optSummary.closed_contracts_count} uzavřených`}
              trend={optSummary.total_realized_pl >= 0 ? 'up' : 'down'}
              animationDelay="0.15s"
            />
          </div>
        )}

        {/* Expiry alert */}
        {optSummary && optSummary.expiring_within_7d > 0 && (
          <div className="mx-4 mb-4 bg-pl-neg/10 border border-pl-neg/30 rounded-xl px-4 py-3 flex items-center gap-3">
            <span className="text-pl-neg text-lg">⚠</span>
            <div>
              <p className="text-sm font-body font-medium text-pl-neg">
                {optSummary.expiring_within_7d} kontraktů expiruje do 7 dní
              </p>
              <Link href="/options" className="text-xs text-text-secondary hover:text-volt">
                Zobrazit opce →
              </Link>
            </div>
          </div>
        )}

        {/* Top positions */}
        {data && data.top_positions.length > 0 && (
          <section className="mb-4">
            <div className="flex items-center justify-between px-4 py-2">
              <h2 className="font-display font-semibold text-lg text-text-primary">Top pozice</h2>
              <Link href="/positions" className="text-xs text-volt font-body">Zobrazit vše</Link>
            </div>
            <div className="bg-surface border-y border-border-subtle">
              {data.top_positions.slice(0, 5).map((pos, i) => (
                <Link key={pos.id} href="/positions">
                  <div className={clsx(
                    'flex items-center justify-between px-4 py-3 opacity-0 animate-fade-up',
                    'border-b border-border-subtle last:border-0 hover:bg-deep/30 transition-colors'
                  )} style={{ animationDelay: `${0.2 + i * 0.05}s`, animationFillMode: 'forwards' }}>
                    <div>
                      <div className="font-display font-semibold text-base">{pos.ticker}</div>
                      <div className="text-xs text-text-secondary font-body">
                        {pos.total_quantity} ks · {pos.currency}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-body font-medium text-sm">
                        {pos.current_price != null ? formatCurrency(pos.current_price, pos.currency) : '—'}
                      </div>
                      <PLBadge value={pos.unrealized_pl} currency={pos.currency} size="sm" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Recent transactions */}
        {data && data.recent_transactions.length > 0 && (
          <section className="mb-4">
            <div className="px-4 py-2">
              <h2 className="font-display font-semibold text-lg text-text-primary">Poslední transakce</h2>
            </div>
            <div className="bg-surface border-y border-border-subtle">
              {data.recent_transactions.slice(0, 5).map((tx, i) => (
                <div key={tx.id} className={clsx(
                  'flex items-center justify-between px-4 py-3 border-b border-border-subtle last:border-0',
                  'opacity-0 animate-fade-up'
                )} style={{ animationDelay: `${0.35 + i * 0.04}s`, animationFillMode: 'forwards' }}>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display font-semibold text-sm">{tx.ticker}</span>
                      <span className="text-xs font-body text-volt bg-volt/10 px-1.5 py-0.5 rounded">
                        {tx.type}
                      </span>
                    </div>
                    <div className="text-xs text-text-secondary font-body">{formatDate(tx.trade_date)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-body text-text-secondary">
                      {tx.quantity != null ? `${tx.quantity} ks` : ''}
                    </div>
                    <div className="text-xs text-text-secondary">
                      {tx.price != null ? formatCurrency(tx.price, tx.currency) : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Empty state */}
        {!loading && (!data || data.stats.positions_count === 0) && (
          <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-surface border border-border-subtle flex items-center justify-center mb-4">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#A0A0A0" strokeWidth="1.5">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="17 8 12 3 7 8"/>
                <line x1="12" y1="3" x2="12" y2="15"/>
              </svg>
            </div>
            <h3 className="font-display font-semibold text-xl text-text-primary mb-2">
              Žádná data
            </h3>
            <p className="text-sm text-text-secondary font-body mb-5">
              Importuj IBKR nebo T212 statement a začni trackovať.
            </p>
            <Link href="/import">
              <button className="bg-volt text-deep font-display font-semibold px-6 py-3 rounded-xl shadow-volt-sm hover:brightness-110 transition-all">
                Importovat data →
              </button>
            </Link>
          </div>
        )}
      </div>

      <BottomNav />
      <HamburgerMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  )
}

function DashboardSkeleton() {
  return (
    <div className="pb-nav px-4 pt-12">
      <div className="skeleton h-8 w-40 mb-6" />
      <div className="skeleton h-32 w-full rounded-2xl mb-4" />
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="skeleton h-24 rounded-xl" />
        <div className="skeleton h-24 rounded-xl" />
      </div>
      <div className="skeleton h-6 w-32 mb-2" />
      {[1,2,3,4,5].map(i => (
        <div key={i} className="skeleton h-14 w-full mb-1 rounded-lg" />
      ))}
      <BottomNav />
    </div>
  )
}
