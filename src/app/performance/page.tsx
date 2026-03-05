'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import { dashboardApi } from '@/lib/api'
import { BottomNav } from '@/components/layout/BottomNav'
import { PageTitle } from '@/components/ui/SectionHeader'
import { formatCurrency, clsx } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

// Mock monthly P/L data (to be replaced with real TWR endpoint when available)
const MOCK_MONTHLY = [
  { month: 'Jan', pl: 1240 },
  { month: 'Feb', pl: -320 },
  { month: 'Mar', pl: 2100 },
  { month: 'Apr', pl: 870 },
  { month: 'May', pl: -150 },
  { month: 'Jun', pl: 1560 },
  { month: 'Jul', pl: 940 },
  { month: 'Aug', pl: 2230 },
  { month: 'Sep', pl: -480 },
  { month: 'Oct', pl: 1100 },
  { month: 'Nov', pl: 760 },
  { month: 'Dec', pl: 1890 },
]

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const val = payload[0].value
    return (
      <div className="bg-deep border border-border-subtle rounded-xl px-3 py-2 shadow-surface">
        <div className="text-xs text-text-secondary font-body mb-0.5">{label}</div>
        <div className={clsx('font-display font-bold text-lg', val >= 0 ? 'text-pl-pos' : 'text-pl-neg')}>
          {val >= 0 ? '+' : ''}{formatCurrency(val, 'USD')}
        </div>
      </div>
    )
  }
  return null
}

export default function PerformancePage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [period, setPeriod] = useState<'YTD' | '1Y' | 'ALL'>('YTD')

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth/login')
  }, [user, authLoading, router])

  const totalPL = MOCK_MONTHLY.reduce((sum, m) => sum + m.pl, 0)
  const posMonths = MOCK_MONTHLY.filter(m => m.pl > 0).length
  const negMonths = MOCK_MONTHLY.filter(m => m.pl < 0).length
  const winRate = Math.round((posMonths / MOCK_MONTHLY.length) * 100)

  return (
    <>
      <div className="pb-nav">
        <PageTitle title="Performance" subtitle="YTD · Time-weighted return" />

        {/* KPI row */}
        <div className="grid grid-cols-3 gap-2 px-4 mb-5">
          {[
            { label: 'Total P/L', value: formatCurrency(totalPL, 'USD'), color: totalPL >= 0 ? 'text-pl-pos' : 'text-pl-neg' },
            { label: 'Win rate', value: `${winRate}%`, color: 'text-volt' },
            { label: 'Pos/Neg', value: `${posMonths}/${negMonths}`, color: 'text-text-primary' },
          ].map((kpi, i) => (
            <div key={kpi.label} className={clsx(
              'bg-surface rounded-xl border border-border-subtle p-3 text-center opacity-0 animate-fade-up'
            )} style={{ animationDelay: `${i * 0.05}s`, animationFillMode: 'forwards' }}>
              <div className={clsx('font-display font-bold text-xl', kpi.color)}>{kpi.value}</div>
              <div className="text-xs text-text-secondary font-body mt-0.5">{kpi.label}</div>
            </div>
          ))}
        </div>

        {/* Period selector */}
        <div className="flex gap-1 px-4 mb-4">
          {(['YTD', '1Y', 'ALL'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={clsx(
                'px-4 py-1.5 rounded-lg text-sm font-display font-semibold tracking-wide transition-all',
                period === p
                  ? 'bg-volt text-deep'
                  : 'bg-surface text-text-secondary border border-border-subtle'
              )}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Monthly P/L bar chart */}
        <div className="mx-4 bg-surface rounded-2xl border border-border-subtle p-4 mb-4 opacity-0 animate-fade-up"
          style={{ animationDelay: '0.15s', animationFillMode: 'forwards' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-base text-text-primary">Měsíční P/L</h3>
            <span className="text-xs text-text-secondary font-body">USD</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={MOCK_MONTHLY} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <XAxis
                dataKey="month"
                tick={{ fill: '#A0A0A0', fontSize: 10, fontFamily: 'var(--font-inter)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#A0A0A0', fontSize: 10, fontFamily: 'var(--font-inter)' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v > 0 ? '+' : ''}${(v/1000).toFixed(1)}k`}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(215,255,0,0.05)' }} />
              <Bar dataKey="pl" radius={[4, 4, 0, 0]} maxBarSize={28}>
                {MOCK_MONTHLY.map((entry, index) => (
                  <Cell key={index} fill={entry.pl >= 0 ? '#00FF87' : '#FF4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* TWR placeholder */}
        <div className="mx-4 bg-surface rounded-2xl border border-border-subtle p-5 opacity-0 animate-fade-up"
          style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}>
          <div className="flex items-center gap-2 mb-3">
            <h3 className="font-display font-semibold text-base text-text-primary">TWR / MWR</h3>
            <span className="text-xs bg-volt/10 text-volt border border-volt/20 rounded px-1.5 py-0.5 font-display font-semibold">
              COMING SOON
            </span>
          </div>
          <p className="text-sm text-text-secondary font-body leading-relaxed">
            Time-weighted return a MWR/XIRR přijdou po implementaci denních portfolio snapshots.
            Zatím je k dispozici P/L z uzavřených pozic.
          </p>
          <div className="mt-4 pt-4 border-t border-border-subtle flex items-center gap-4">
            <div>
              <div className="text-xs text-text-secondary font-body">Closed P/L (options)</div>
              <div className="font-display font-semibold text-lg text-pl-pos">+{formatCurrency(4280, 'USD')}</div>
            </div>
            <div>
              <div className="text-xs text-text-secondary font-body">Transactions</div>
              <div className="font-display font-semibold text-lg text-text-primary">247</div>
            </div>
          </div>
        </div>
      </div>
      <BottomNav />
    </>
  )
}
