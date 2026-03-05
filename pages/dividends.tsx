/**
 * Dividends — monthly overview, gross/tax/net, by ticker
 */

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { withAuth } from '@/lib/auth'
import { dividendsApi } from '@/lib/api'

interface DividendByTicker {
  ticker: string
  gross: number
  tax: number
  net: number
  currency: string
  count: number
}

interface DividendByMonth {
  month: string
  gross: number
  tax: number
  net: number
}

interface DividendSummary {
  totals_by_currency: Record<string, { gross: number; tax: number; net: number }>
  by_ticker: DividendByTicker[]
  by_month: DividendByMonth[]
}

const fmtAmt = (v: number, currency: string) => {
  const sym = currency === 'CZK' ? 'Kč' : currency === 'EUR' ? '€' : '$'
  return `${sym}${v.toFixed(2)}`
}

function Dividends() {
  const [summary, setSummary] = useState<DividendSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'month' | 'ticker'>('month')

  useEffect(() => {
    dividendsApi.summary()
      .then(({ data }) => setSummary(data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const totalNet = Object.values(summary?.totals_by_currency ?? {}).reduce((s, v) => s + v.net, 0)

  return (
    <Layout title="Dividends">
      {/* Total */}
      <div className="surface-card" style={{ padding: '16px', marginBottom: 16, borderLeft: '3px solid var(--volt)' }}>
        <div style={{ fontSize: 10, fontFamily: 'Rajdhani', fontWeight: 700, letterSpacing: '0.07em', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 4 }}>
          Total Net Dividends
        </div>
        {loading ? (
          <div className="skeleton" style={{ width: 120, height: 28 }} />
        ) : (
          <div className="number-font" style={{ fontSize: 28, color: 'var(--positive)' }}>
            +${totalNet.toFixed(2)}
          </div>
        )}
      </div>

      {/* Currency breakdown */}
      {!loading && summary?.totals_by_currency && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
          {Object.entries(summary.totals_by_currency).map(([currency, totals]) => (
            <div key={currency} className="deep-card" style={{ padding: '10px 14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 14 }}>{currency}</span>
                <span className="number-font" style={{ fontSize: 16, color: 'var(--positive)' }}>
                  +{fmtAmt(totals.net, currency)}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 12, fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
                <span>Gross: {fmtAmt(totals.gross, currency)}</span>
                <span>·</span>
                <span>Tax: -{fmtAmt(totals.tax, currency)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 12, background: 'var(--deep)', borderRadius: 8, padding: 3 }}>
        {(['month', 'ticker'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: 6,
              border: 'none',
              background: tab === t ? 'var(--surface)' : 'transparent',
              color: tab === t ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontFamily: 'Rajdhani',
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: '0.04em',
              cursor: 'pointer',
              textTransform: 'capitalize',
            }}
          >
            By {t}
          </button>
        ))}
      </div>

      {/* By month */}
      {tab === 'month' && (
        <div className="surface-card" style={{ padding: '0 14px' }}>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                <div className="skeleton" style={{ width: 80, height: 15 }} />
                <div className="skeleton" style={{ width: 60, height: 15 }} />
              </div>
            ))
          ) : !summary?.by_month?.length ? (
            <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
              No dividend data yet
            </div>
          ) : (
            summary.by_month.map((m, i) => (
              <div key={m.month} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: i < summary.by_month.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <div>
                  <div className="number-font" style={{ fontSize: 14 }}>{m.month}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
                    tax: -${m.tax.toFixed(2)}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="number-font" style={{ fontSize: 16, color: 'var(--positive)' }}>+${m.net.toFixed(2)}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>gross: ${m.gross.toFixed(2)}</div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* By ticker */}
      {tab === 'ticker' && (
        <div className="surface-card" style={{ padding: '0 14px' }}>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                <div className="skeleton" style={{ width: 80, height: 15 }} />
                <div className="skeleton" style={{ width: 60, height: 15 }} />
              </div>
            ))
          ) : !summary?.by_ticker?.length ? (
            <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
              No dividend data yet
            </div>
          ) : (
            summary.by_ticker.map((t, i) => (
              <div key={t.ticker} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: i < summary.by_ticker.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <div>
                  <div className="number-font" style={{ fontSize: 14 }}>{t.ticker}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
                    {t.count}× · {t.currency}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="number-font" style={{ fontSize: 16, color: 'var(--positive)' }}>+{fmtAmt(t.net, t.currency)}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
                    gross: {fmtAmt(t.gross, t.currency)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </Layout>
  )
}

export default withAuth(Dividends)
