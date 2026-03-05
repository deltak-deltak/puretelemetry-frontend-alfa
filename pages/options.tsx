/**
 * Options — hero feature of PureTelemetry
 * Open positions grouped by underlying, expiry list, closed P/L
 */

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import OptionRow from '@/components/OptionRow'
import PLBadge from '@/components/PLBadge'
import { withAuth } from '@/lib/auth'
import { optionsApi } from '@/lib/api'

interface OptionContract {
  ticker: string
  underlying: string
  expiry: string
  strike: number
  right: string
  net_quantity: number
  unrealized_premium: number
  realized_pl: number
  dte: number | null
  is_short: boolean
  currency: string
  status: string
}

interface OptionsSummary {
  open_contracts_count: number
  closed_contracts_count: number
  total_open_premium: number
  total_realized_pl: number
  expiring_within_7d: number
  expiring_within_30d: number
}

type Tab = 'open' | 'expiring' | 'closed'

function Options() {
  const [tab, setTab] = useState<Tab>('open')
  const [summary, setSummary] = useState<OptionsSummary | null>(null)
  const [open, setOpen] = useState<OptionContract[]>([])
  const [expiring, setExpiring] = useState<OptionContract[]>([])
  const [closed, setClosed] = useState<OptionContract[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [sumRes, openRes, expRes, closedRes] = await Promise.allSettled([
          optionsApi.summary(),
          optionsApi.open(),
          optionsApi.expiring(30),
          optionsApi.closedPL(),
        ])
        if (sumRes.status === 'fulfilled') setSummary(sumRes.value.data)
        if (openRes.status === 'fulfilled') setOpen(openRes.value.data.items || [])
        if (expRes.status === 'fulfilled') setExpiring(expRes.value.data.items || [])
        if (closedRes.status === 'fulfilled') setClosed(closedRes.value.data.items || [])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Group open by underlying
  const openByUnderlying = open.reduce<Record<string, OptionContract[]>>((acc, c) => {
    if (!acc[c.underlying]) acc[c.underlying] = []
    acc[c.underlying].push(c)
    return acc
  }, {})

  const tabs = [
    { key: 'open' as Tab, label: 'Open', count: summary?.open_contracts_count },
    { key: 'expiring' as Tab, label: 'Expiring', count: summary?.expiring_within_30d, alert: (summary?.expiring_within_7d ?? 0) > 0 },
    { key: 'closed' as Tab, label: 'Closed P/L', count: summary?.closed_contracts_count },
  ]

  return (
    <Layout title="Options">
      {/* Summary KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
        <div className="surface-card" style={{ padding: '12px 14px', borderLeft: '3px solid var(--volt)' }}>
          <div style={{ fontSize: 10, fontFamily: 'Rajdhani', fontWeight: 700, letterSpacing: '0.07em', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 4 }}>Open Premium</div>
          <div className="number-font" style={{ fontSize: 20, color: (summary?.total_open_premium ?? 0) >= 0 ? 'var(--positive)' : 'var(--negative)' }}>
            {loading ? '—' : `${(summary?.total_open_premium ?? 0) >= 0 ? '+' : ''}$${(summary?.total_open_premium ?? 0).toFixed(2)}`}
          </div>
        </div>
        <div className="surface-card" style={{ padding: '12px 14px' }}>
          <div style={{ fontSize: 10, fontFamily: 'Rajdhani', fontWeight: 700, letterSpacing: '0.07em', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 4 }}>Realized P/L</div>
          <div className="number-font" style={{ fontSize: 20, color: (summary?.total_realized_pl ?? 0) >= 0 ? 'var(--positive)' : 'var(--negative)' }}>
            {loading ? '—' : `${(summary?.total_realized_pl ?? 0) >= 0 ? '+' : ''}$${(summary?.total_realized_pl ?? 0).toFixed(2)}`}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'var(--deep)', borderRadius: 10, padding: 3 }}>
        {tabs.map(({ key, label, count, alert }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{
              flex: 1,
              padding: '9px 6px',
              borderRadius: 8,
              border: 'none',
              background: tab === key ? 'var(--surface)' : 'transparent',
              color: tab === key ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontFamily: 'Rajdhani',
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: '0.04em',
              cursor: 'pointer',
              transition: 'all 0.15s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
            }}
          >
            <span>{label}</span>
            {count !== undefined && (
              <span
                style={{
                  fontSize: 11,
                  background: tab === key && alert ? 'rgba(255,68,68,0.25)' : 'rgba(255,255,255,0.1)',
                  color: alert ? '#FF4444' : 'inherit',
                  borderRadius: 4,
                  padding: '1px 5px',
                  minWidth: 20,
                  textAlign: 'center',
                }}
              >
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="surface-card" style={{ padding: '0 14px' }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} style={{ padding: '14px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div className="skeleton" style={{ width: 120, height: 16, marginBottom: 6 }} />
                <div className="skeleton" style={{ width: 180, height: 12 }} />
              </div>
              <div className="skeleton" style={{ width: 60, height: 24 }} />
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Open tab — grouped by underlying */}
          {tab === 'open' && (
            <div>
              {Object.keys(openByUnderlying).length === 0 ? (
                <div className="surface-card" style={{ padding: '32px 14px', textAlign: 'center', color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>🎯</div>
                  <div>No open option positions</div>
                </div>
              ) : (
                Object.entries(openByUnderlying).map(([underlying, contracts]) => {
                  const groupPremium = contracts.reduce((s, c) => s + c.unrealized_premium, 0)
                  return (
                    <div key={underlying} style={{ marginBottom: 14 }}>
                      {/* Group header */}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 6,
                          padding: '0 2px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="number-font" style={{ fontSize: 16, letterSpacing: '0.04em' }}>{underlying}</span>
                          <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
                            {contracts.length} contract{contracts.length > 1 ? 's' : ''}
                          </span>
                        </div>
                        <PLBadge value={groupPremium} currency={contracts[0].currency} size="sm" />
                      </div>

                      <div className="surface-card" style={{ padding: '0 14px' }}>
                        {contracts
                          .sort((a, b) => new Date(a.expiry).getTime() - new Date(b.expiry).getTime())
                          .map((c) => (
                            <OptionRow
                              key={c.ticker}
                              ticker={c.ticker}
                              underlying={c.underlying}
                              expiry={c.expiry}
                              strike={c.strike}
                              right={c.right}
                              netQuantity={c.net_quantity}
                              unrealizedPremium={c.unrealized_premium}
                              dte={c.dte}
                              isShort={c.is_short}
                              currency={c.currency}
                              status={c.status}
                            />
                          ))}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          )}

          {/* Expiring tab */}
          {tab === 'expiring' && (
            <div className="surface-card" style={{ padding: '0 14px' }}>
              {expiring.length === 0 ? (
                <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
                  No options expiring within 30 days
                </div>
              ) : (
                expiring
                  .sort((a, b) => (a.dte ?? 999) - (b.dte ?? 999))
                  .map((c) => (
                    <OptionRow
                      key={c.ticker}
                      ticker={c.ticker}
                      underlying={c.underlying}
                      expiry={c.expiry}
                      strike={c.strike}
                      right={c.right}
                      netQuantity={c.net_quantity}
                      unrealizedPremium={c.unrealized_premium}
                      dte={c.dte}
                      isShort={c.is_short}
                      currency={c.currency}
                      status={c.status}
                    />
                  ))
              )}
            </div>
          )}

          {/* Closed P/L tab */}
          {tab === 'closed' && (
            <div className="surface-card" style={{ padding: '0 14px' }}>
              {closed.length === 0 ? (
                <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
                  No closed options yet
                </div>
              ) : (
                closed.map((c) => (
                  <OptionRow
                    key={c.ticker}
                    ticker={c.ticker}
                    underlying={c.underlying}
                    expiry={c.expiry}
                    strike={c.strike}
                    right={c.right}
                    netQuantity={c.net_quantity}
                    unrealizedPremium={c.unrealized_premium}
                    realizedPL={c.realized_pl}
                    dte={c.dte}
                    isShort={c.is_short}
                    currency={c.currency}
                    status={c.status}
                  />
                ))
              )}
            </div>
          )}
        </>
      )}
    </Layout>
  )
}

export default withAuth(Options)
