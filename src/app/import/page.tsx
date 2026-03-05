'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import { importsApi } from '@/lib/api'
import { Statement, ImportIBKRResponse } from '@/types/api'
import { ImportStepper } from '@/components/ui/ImportStepper'
import { BottomNav } from '@/components/layout/BottomNav'
import { PageTitle } from '@/components/ui/SectionHeader'
import { formatDate, clsx } from '@/lib/utils'

export default function ImportPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [statements, setStatements] = useState<Statement[]>([])
  const [statementsLoading, setStatementsLoading] = useState(true)
  const [lastResult, setLastResult] = useState<ImportIBKRResponse | null>(null)

  useEffect(() => {
    if (!authLoading) {
      if (!user) { router.push('/auth/login'); return }
      importsApi.statements()
        .then(r => setStatements(r.data?.items ?? r.data ?? []))
        .catch(() => setStatements([]))
        .finally(() => setStatementsLoading(false))
    }
  }, [user, authLoading, router])

  const handleSuccess = (result: ImportIBKRResponse) => {
    setLastResult(result)
    // Refresh statements list
    importsApi.statements()
      .then(r => setStatements(r.data?.items ?? r.data ?? []))
      .catch(() => {})
  }

  const brokerColor = (broker: string) => {
    if (broker.toLowerCase().includes('ibkr') || broker.toLowerCase().includes('interactive')) return 'text-blue-400'
    if (broker.toLowerCase().includes('t212') || broker.toLowerCase().includes('trading212')) return 'text-green-400'
    return 'text-text-secondary'
  }

  return (
    <>
      <div className="pb-nav">
        <PageTitle title="Import dat" subtitle="IBKR Flex · Trading 212" />

        {/* Stepper */}
        <div className="mb-6">
          <ImportStepper onSuccess={handleSuccess} />
        </div>

        {/* Import history */}
        <div className="px-4 mb-2">
          <h2 className="font-display font-semibold text-lg text-text-primary">Historie importů</h2>
        </div>

        {statementsLoading ? (
          <div className="bg-surface border-y border-border-subtle">
            {[1,2,3].map(i => (
              <div key={i} className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
                <div className="skeleton h-5 w-32 rounded" />
                <div className="skeleton h-4 w-20 rounded" />
              </div>
            ))}
          </div>
        ) : statements.length === 0 ? (
          <div className="mx-4 bg-surface rounded-xl border border-border-subtle p-5 text-center">
            <p className="text-text-secondary font-body text-sm">Žádné importy zatím.</p>
          </div>
        ) : (
          <div className="bg-surface border-y border-border-subtle">
            {statements.map((s, i) => (
              <div key={s.id} className={clsx(
                'px-4 py-3 border-b border-border-subtle last:border-0 opacity-0 animate-fade-up'
              )} style={{ animationDelay: `${i * 0.04}s`, animationFillMode: 'forwards' }}>
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={clsx('text-xs font-display font-bold uppercase tracking-wide', brokerColor(s.broker))}>
                        {s.broker}
                      </span>
                      <span className={clsx(
                        'text-xs px-1.5 py-0.5 rounded font-body',
                        s.status === 'done' ? 'bg-pl-pos/10 text-pl-pos' :
                        s.status === 'error' ? 'bg-pl-neg/10 text-pl-neg' :
                        'bg-surface text-text-secondary'
                      )}>
                        {s.status}
                      </span>
                    </div>
                    <div className="text-xs text-text-secondary font-body truncate">{s.filename}</div>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <div className="text-xs text-text-secondary font-body">
                      {formatDate(s.uploaded_at, 'd. M. yyyy')}
                    </div>
                    {s.transactions_count > 0 && (
                      <div className="text-xs text-text-secondary">
                        {s.transactions_count} tx
                      </div>
                    )}
                  </div>
                </div>
                {s.trade_date_from && s.trade_date_to && (
                  <div className="text-xs text-text-secondary font-body mt-1">
                    {formatDate(s.trade_date_from)} – {formatDate(s.trade_date_to)}
                  </div>
                )}
                {s.error_message && (
                  <div className="text-xs text-pl-neg font-body mt-1 truncate">{s.error_message}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      <BottomNav />
    </>
  )
}
