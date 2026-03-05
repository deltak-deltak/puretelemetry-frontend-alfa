/**
 * Performance — basic performance overview (Sprint 4 scope)
 * Full TWR/MWR requires portfolio snapshots — future sprint
 */

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { withAuth } from '@/lib/auth'
import { dashboardApi } from '@/lib/api'

interface PerformanceData {
  positions_count: number
  transactions_count: number
  statements_count: number
  last_trade_at: string | null
  total_cost_by_currency: Record<string, number>
}

const fmtDate = (iso: string | null) => {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('cs-CZ', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

function Performance() {
  const [data, setData] = useState<PerformanceData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardApi.get()
      .then(({ data }) => setData(data.stats))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <Layout title="Performance">
      {/* Notice about TWR/MWR */}
      <div
        style={{
          padding: '12px 14px',
          background: 'rgba(215,255,0,0.05)',
          border: '1px solid rgba(215,255,0,0.15)',
          borderRadius: 8,
          marginBottom: 16,
          display: 'flex',
          gap: 10,
          alignItems: 'flex-start',
        }}
      >
        <span style={{ fontSize: 16 }}>⚡</span>
        <div>
          <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 13, color: 'var(--volt)', marginBottom: 2 }}>
            TWR/MWR — Coming in Sprint 5
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Full time-weighted and money-weighted return calculations require daily portfolio snapshots. Meanwhile, portfolio stats are available below.
          </div>
        </div>
      </div>

      {/* Portfolio stats */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {[
          { label: 'Open Positions', value: loading ? '—' : String(data?.positions_count ?? 0) },
          { label: 'Total Transactions', value: loading ? '—' : String(data?.transactions_count ?? 0) },
          { label: 'Imported Statements', value: loading ? '—' : String(data?.statements_count ?? 0) },
          { label: 'Last Trade', value: loading ? '—' : fmtDate(data?.last_trade_at ?? null) },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="surface-card"
            style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <span style={{ fontSize: 14, color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>{label}</span>
            <span className="number-font" style={{ fontSize: 18 }}>
              {loading ? <span className="skeleton" style={{ display: 'inline-block', width: 60, height: 18 }} /> : value}
            </span>
          </div>
        ))}
      </div>

      {/* Cost basis by currency */}
      {!loading && data?.total_cost_by_currency && Object.keys(data.total_cost_by_currency).length > 0 && (
        <div style={{ marginTop: 20 }}>
          <div style={{ fontSize: 11, fontFamily: 'Rajdhani', fontWeight: 700, letterSpacing: '0.07em', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 10 }}>
            Cost Basis by Currency
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {Object.entries(data.total_cost_by_currency).map(([currency, amount]) => (
              <div
                key={currency}
                className="surface-card"
                style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: currency === 'USD' ? 'var(--volt)' : currency === 'EUR' ? '#60A5FA' : 'var(--text-secondary)',
                    }}
                  />
                  <span style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 15, letterSpacing: '0.04em' }}>{currency}</span>
                </div>
                <span className="number-font" style={{ fontSize: 18 }}>
                  {currency === 'CZK' ? 'Kč' : currency === 'EUR' ? '€' : '$'}
                  {amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Layout>
  )
}

export default withAuth(Performance)
