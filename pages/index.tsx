/**
 * Dashboard — hero screen, opens 10x a day
 * Total Value (CZK+USD dual view), Daily P/L, top positions, expiring options
 */

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import KPICard from '@/components/KPICard'
import PLBadge from '@/components/PLBadge'
import { withAuth } from '@/lib/auth'
import { dashboardApi, optionsApi, marketApi } from '@/lib/api'

interface DashboardStats {
  positions_count: number
  statements_count: number
  transactions_count: number
  last_import_at: string | null
  last_trade_at: string | null
  total_cost_by_currency: Record<string, number>
}

interface Position {
  id: number
  ticker: string
  total_quantity: number
  avg_buy_price: number
  current_price: number | null
  market_value: number | null
  unrealized_pl: number | null
  currency: string
}

interface OptionContract {
  ticker: string
  underlying: string
  expiry: string
  strike: number
  right: string
  is_short: boolean
  unrealized_premium: number
  dte: number | null
  currency: string
}

interface OptionsSummary {
  open_contracts_count: number
  total_open_premium: number
  expiring_within_7d: number
  total_realized_pl: number
}

const fmtCurrency = (val: number, currency = 'USD') => {
  const sym = currency === 'CZK' ? 'Kč' : currency === 'EUR' ? '€' : '$'
  if (Math.abs(val) >= 1_000_000) return `${sym}${(val / 1_000_000).toFixed(2)}M`
  if (Math.abs(val) >= 1_000) return `${sym}${(val / 1_000).toFixed(1)}k`
  return `${sym}${val.toFixed(2)}`
}

const relativeTime = (iso: string | null) => {
  if (!iso) return 'never'
  const diff = Date.now() - new Date(iso).getTime()
  const h = Math.floor(diff / 3_600_000)
  const d = Math.floor(diff / 86_400_000)
  if (h < 1) return 'just now'
  if (h < 24) return `${h}h ago`
  return `${d}d ago`
}

function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [positions, setPositions] = useState<Position[]>([])
  const [optSummary, setOptSummary] = useState<OptionsSummary | null>(null)
  const [expiring, setExpiring] = useState<OptionContract[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const [dashRes, optSumRes, expRes] = await Promise.allSettled([
          dashboardApi.get(),
          optionsApi.summary(),
          optionsApi.expiring(7),
        ])

        if (dashRes.status === 'fulfilled') {
          setStats(dashRes.value.data.stats)
          setPositions(dashRes.value.data.top_positions || [])
        }
        if (optSumRes.status === 'fulfilled') setOptSummary(optSumRes.value.data)
        if (expRes.status === 'fulfilled') setExpiring(expRes.value.data.items || [])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleRefreshPrices = async () => {
    setRefreshing(true)
    try {
      await marketApi.refreshPrices()
      window.location.reload()
    } catch {
      // graceful fail
    } finally {
      setRefreshing(false)
    }
  }

  // Total portfolio value
  const totalUSD = stats?.total_cost_by_currency?.USD || 0
  const totalCZK = stats?.total_cost_by_currency?.CZK || 0

  return (
    <Layout hideHeader>
      {/* Brand header for dashboard */}
      <div style={{ marginBottom: 20, paddingTop: 4 }}>
        <div
          style={{
            fontFamily: 'Rajdhani',
            fontWeight: 700,
            fontSize: 13,
            letterSpacing: '0.12em',
            color: 'var(--text-secondary)',
            textTransform: 'uppercase',
            marginBottom: 6,
          }}
        >
          Portfolio Overview
        </div>

        {/* Total value — hero number */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
          {loading ? (
            <div className="skeleton" style={{ width: 180, height: 44 }} />
          ) : (
            <>
              <div>
                <div
                  className="number-font volt-glow"
                  style={{ fontSize: 42, color: 'var(--volt)', lineHeight: 1 }}
                >
                  {fmtCurrency(totalUSD, 'USD')}
                </div>
                {totalCZK > 0 && (
                  <div
                    className="number-font"
                    style={{ fontSize: 16, color: 'var(--text-secondary)', marginTop: 2 }}
                  >
                    {fmtCurrency(totalCZK, 'CZK')}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {stats?.last_trade_at && (
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'Rajdhani', marginTop: 4 }}>
            Last trade: {relativeTime(stats.last_trade_at)} · {stats.transactions_count} transactions
          </div>
        )}
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
        <KPICard
          label="Open Positions"
          value={loading ? '—' : stats?.positions_count ?? 0}
          loading={loading}
        />
        <KPICard
          label="Open Options"
          value={loading ? '—' : optSummary?.open_contracts_count ?? 0}
          loading={loading}
          trendLabel={optSummary?.expiring_within_7d ? `${optSummary.expiring_within_7d} expiring soon` : undefined}
          trend={optSummary?.expiring_within_7d ? 'down' : 'neutral'}
        />
        <KPICard
          label="Open Premium"
          value={loading ? '—' : fmtCurrency(optSummary?.total_open_premium ?? 0)}
          loading={loading}
          trend={(optSummary?.total_open_premium ?? 0) >= 0 ? 'up' : 'down'}
        />
        <KPICard
          label="Realized P/L"
          value={loading ? '—' : fmtCurrency(optSummary?.total_realized_pl ?? 0)}
          loading={loading}
          trend={(optSummary?.total_realized_pl ?? 0) >= 0 ? 'up' : 'down'}
        />
      </div>

      {/* Expiring options alert */}
      {expiring.length > 0 && (
        <section style={{ marginBottom: 20 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 10,
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: '#FF4444',
                boxShadow: '0 0 8px rgba(255,68,68,0.6)',
                animation: 'pulseVolt 1.5s ease-in-out infinite',
              }}
            />
            <span
              style={{
                fontFamily: 'Rajdhani',
                fontWeight: 700,
                fontSize: 12,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#FF4444',
              }}
            >
              Expiring ≤ 7 days
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {expiring.slice(0, 3).map((c) => (
              <div
                key={c.ticker}
                className="surface-card"
                style={{
                  padding: '10px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderLeft: '3px solid #FF4444',
                  borderRadius: 8,
                }}
              >
                <div>
                  <span className="number-font" style={{ fontSize: 15 }}>{c.underlying}</span>
                  <span style={{ fontSize: 11, color: c.right === 'C' ? '#60A5FA' : '#F87171', marginLeft: 6, fontFamily: 'Rajdhani', fontWeight: 700 }}>
                    {c.right === 'C' ? 'CALL' : 'PUT'}
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--text-secondary)', marginLeft: 6, fontFamily: 'Rajdhani' }}>
                    ${c.strike} · {c.dte}d
                  </span>
                </div>
                <PLBadge value={c.unrealized_premium} currency={c.currency} size="sm" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Top positions */}
      <section>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
          }}
        >
          <span
            style={{
              fontFamily: 'Rajdhani',
              fontWeight: 700,
              fontSize: 12,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--text-secondary)',
            }}
          >
            Top Positions
          </span>

          <button
            onClick={handleRefreshPrices}
            disabled={refreshing}
            style={{
              background: 'transparent',
              border: '1px solid var(--border)',
              borderRadius: 6,
              padding: '4px 10px',
              cursor: refreshing ? 'not-allowed' : 'pointer',
              fontSize: 11,
              fontFamily: 'Rajdhani',
              fontWeight: 700,
              letterSpacing: '0.05em',
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              transition: 'all 0.15s',
            }}
          >
            {refreshing ? 'REFRESHING...' : '↻ PRICES'}
          </button>
        </div>

        <div className="surface-card" style={{ padding: '0 14px' }}>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                <div className="skeleton" style={{ width: 80, height: 16 }} />
                <div className="skeleton" style={{ width: 60, height: 16 }} />
              </div>
            ))
          ) : positions.length === 0 ? (
            <div style={{ padding: '28px 0', textAlign: 'center', color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📂</div>
              <div style={{ fontSize: 14 }}>No positions yet</div>
              <div style={{ fontSize: 12, marginTop: 4 }}>Import a statement to get started</div>
            </div>
          ) : (
            positions.slice(0, 8).map((pos, i) => (
              <div
                key={pos.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '11px 0',
                  borderBottom: i < positions.length - 1 ? '1px solid var(--border)' : 'none',
                }}
              >
                <div>
                  <span className="number-font" style={{ fontSize: 15 }}>{pos.ticker}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-secondary)', marginLeft: 8, fontFamily: 'Rajdhani' }}>
                    {pos.total_quantity > 0 ? '+' : ''}{pos.total_quantity} × {pos.currency === 'CZK' ? 'Kč' : '$'}{pos.avg_buy_price.toFixed(2)}
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  {pos.market_value !== null && pos.market_value !== undefined ? (
                    <>
                      <div className="number-font" style={{ fontSize: 14 }}>
                        {pos.currency === 'CZK' ? 'Kč' : '$'}{pos.market_value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </div>
                      {pos.unrealized_pl !== null && pos.unrealized_pl !== undefined && (
                        <PLBadge value={pos.unrealized_pl} currency={pos.currency} size="sm" />
                      )}
                    </>
                  ) : (
                    <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>NO PRICE</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Import CTA if no data */}
      {!loading && stats && stats.statements_count === 0 && (
        <div
          className="surface-card"
          style={{
            marginTop: 20,
            padding: '20px',
            textAlign: 'center',
            borderColor: 'rgba(215,255,0,0.2)',
          }}
        >
          <div style={{ fontSize: 32, marginBottom: 10 }}>📥</div>
          <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 18, marginBottom: 6 }}>
            Import your first statement
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
            Supports IBKR Flex Query and Trading 212 CSV exports
          </div>
          <a
            href="/import"
            style={{
              display: 'inline-block',
              padding: '11px 24px',
              background: 'var(--volt)',
              color: '#000',
              borderRadius: 8,
              fontFamily: 'Rajdhani',
              fontWeight: 700,
              fontSize: 14,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              textDecoration: 'none',
            }}
          >
            GO TO IMPORT →
          </a>
        </div>
      )}
    </Layout>
  )
}

export default withAuth(Dashboard)
