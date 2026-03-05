/**
 * Positions — stock/ETF positions with live prices
 */

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import TickerRow from '@/components/TickerRow'
import { withAuth } from '@/lib/auth'
import { positionsApi } from '@/lib/api'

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

function Positions() {
  const [positions, setPositions] = useState<Position[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    positionsApi.list(1, 200)
      .then(({ data }) => setPositions(data.items || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const filtered = positions.filter(
    (p) =>
      p.ticker.toLowerCase().includes(search.toLowerCase()) ||
      p.currency.toLowerCase().includes(search.toLowerCase())
  )

  const totalMarketValue = positions.reduce((sum, p) => {
    // Only USD for simplicity
    if (p.currency === 'USD' && p.market_value) return sum + p.market_value
    return sum
  }, 0)

  const totalUnrealizedPL = positions.reduce((sum, p) => {
    if (p.currency === 'USD' && p.unrealized_pl) return sum + p.unrealized_pl
    return sum
  }, 0)

  return (
    <Layout title="Positions">
      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
        <div className="surface-card" style={{ padding: '12px 14px' }}>
          <div style={{ fontSize: 10, fontFamily: 'Rajdhani', fontWeight: 700, letterSpacing: '0.07em', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 4 }}>Total Value</div>
          <div className="number-font" style={{ fontSize: 22, color: 'var(--volt)' }}>
            ${totalMarketValue > 0 ? totalMarketValue.toLocaleString('en-US', { maximumFractionDigits: 0 }) : '—'}
          </div>
        </div>
        <div className="surface-card" style={{ padding: '12px 14px' }}>
          <div style={{ fontSize: 10, fontFamily: 'Rajdhani', fontWeight: 700, letterSpacing: '0.07em', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 4 }}>Unrealized P/L</div>
          <div
            className="number-font"
            style={{ fontSize: 22, color: totalUnrealizedPL >= 0 ? 'var(--positive)' : 'var(--negative)' }}
          >
            {totalUnrealizedPL > 0 ? '+' : ''}{totalUnrealizedPL !== 0 ? `$${totalUnrealizedPL.toFixed(0)}` : '—'}
          </div>
        </div>
      </div>

      {/* Search */}
      <div style={{ marginBottom: 12 }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search ticker..."
          style={{
            width: '100%',
            padding: '10px 14px',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 8,
            color: 'var(--text-primary)',
            fontSize: 14,
            outline: 'none',
            fontFamily: 'Inter',
          }}
        />
      </div>

      {/* List */}
      <div className="surface-card" style={{ padding: '0 14px' }}>
        {loading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
              <div className="skeleton" style={{ width: 100, height: 16 }} />
              <div className="skeleton" style={{ width: 70, height: 16 }} />
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
            {search ? `No positions matching "${search}"` : 'No positions found'}
          </div>
        ) : (
          filtered.map((pos) => (
            <TickerRow
              key={pos.id}
              ticker={pos.ticker}
              quantity={pos.total_quantity}
              avgPrice={pos.avg_buy_price}
              currentPrice={pos.current_price ?? undefined}
              currency={pos.currency}
              marketValue={pos.market_value ?? undefined}
              unrealizedPL={pos.unrealized_pl ?? undefined}
            />
          ))
        )}
      </div>

      <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'Rajdhani', textAlign: 'right' }}>
        {!loading && `${filtered.length} of ${positions.length} positions`}
      </div>
    </Layout>
  )
}

export default withAuth(Positions)
