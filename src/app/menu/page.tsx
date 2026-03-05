'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth'
import { BottomNav } from '@/components/layout/BottomNav'
import { clsx } from '@/lib/utils'

export default function MenuPage() {
  const { user, loading, logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) router.push('/auth/login')
  }, [user, loading, router])

  const sections = [
    {
      title: 'Data',
      items: [
        { href: '/import', label: 'Import dat', description: 'Nahrát IBKR nebo T212 statement', icon: '📥' },
        { href: '/dividends', label: 'Dividendy', description: 'Gross · Tax · Net přehled', icon: '💰' },
      ],
    },
    {
      title: 'Účet',
      items: [
        { href: '/settings', label: 'Nastavení', description: 'Měna, preferencí, profil', icon: '⚙️' },
      ],
    },
  ]

  return (
    <>
      <div className="pb-nav">
        {/* Header */}
        <div className="px-4 pt-12 pb-6 border-b border-border-subtle">
          <div className="font-display font-bold text-3xl text-text-primary mb-0.5">
            Pure<span className="text-volt">Telemetry</span>
          </div>
          <div className="text-sm text-text-secondary font-body">{user?.email}</div>
          <div className="mt-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-display font-semibold uppercase tracking-widest text-volt border border-volt/30 rounded-full px-3 py-1 bg-volt/5">
              <span className="w-1.5 h-1.5 rounded-full bg-volt" />
              {user?.plan ?? 'free'} plan
            </span>
          </div>
        </div>

        {/* Sections */}
        {sections.map((section) => (
          <div key={section.title} className="mt-4">
            <div className="px-4 pb-1">
              <span className="text-xs text-text-secondary uppercase tracking-widest font-body">{section.title}</span>
            </div>
            <div className="bg-surface border-y border-border-subtle">
              {section.items.map((item, i) => (
                <Link key={item.href} href={item.href}>
                  <div className={clsx(
                    'flex items-center gap-4 px-4 py-4 border-b border-border-subtle last:border-0',
                    'hover:bg-deep/50 transition-colors active:bg-deep',
                    'opacity-0 animate-fade-up'
                  )} style={{ animationDelay: `${i * 0.06}s`, animationFillMode: 'forwards' }}>
                    <span className="text-2xl">{item.icon}</span>
                    <div>
                      <div className="font-body font-medium text-base text-text-primary">{item.label}</div>
                      <div className="text-xs text-text-secondary font-body">{item.description}</div>
                    </div>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A0A0A0" strokeWidth="2" className="ml-auto shrink-0">
                      <polyline points="9 18 15 12 9 6"/>
                    </svg>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}

        {/* Version */}
        <div className="px-4 py-6 text-center">
          <p className="text-xs text-text-secondary/40 font-body">PureTelemetry v0.1 · Sprint 4</p>
        </div>

        {/* Logout */}
        <div className="px-4 pb-4">
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-pl-neg/30 text-pl-neg hover:bg-pl-neg/10 transition-colors font-body font-medium"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Odhlásit se
          </button>
        </div>
      </div>
      <BottomNav />
    </>
  )
}
