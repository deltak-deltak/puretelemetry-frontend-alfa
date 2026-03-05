'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth'
import { BottomNav } from '@/components/layout/BottomNav'
import { PageTitle } from '@/components/ui/SectionHeader'

export default function SettingsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) router.push('/auth/login')
  }, [user, loading, router])

  return (
    <>
      <div className="pb-nav">
        <PageTitle title="Nastavení" subtitle={user?.email} />

        <div className="px-4 mt-4">
          <div className="bg-surface rounded-2xl border border-border-subtle p-5 text-center">
            <div className="text-4xl mb-3">⚙️</div>
            <h3 className="font-display font-semibold text-xl text-text-primary mb-2">Coming soon</h3>
            <p className="text-sm text-text-secondary font-body">
              Nastavení měny, notifikací a dalších preferencí přijdou v další verzi.
            </p>
          </div>

          {/* Account info */}
          <div className="mt-4 bg-surface rounded-2xl border border-border-subtle">
            {[
              { label: 'Email', value: user?.email ?? '—' },
              { label: 'Base currency', value: user?.base_currency ?? 'CZK' },
              { label: 'Plan', value: user?.plan ?? 'free' },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between px-4 py-3 border-b border-border-subtle last:border-0">
                <span className="text-sm text-text-secondary font-body">{row.label}</span>
                <span className="text-sm text-text-primary font-body font-medium">{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <BottomNav />
    </>
  )
}
