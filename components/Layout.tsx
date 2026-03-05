/**
 * Layout — main app shell with bottom nav + hamburger menu
 */

import { useState, ReactNode } from 'react'
import Head from 'next/head'
import BottomNav from './BottomNav'
import HamburgerMenu from './HamburgerMenu'

interface LayoutProps {
  children: ReactNode
  title?: string
  /** Hide the page header (for dashboard) */
  hideHeader?: boolean
}

export default function Layout({ children, title, hideHeader = false }: LayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      <Head>
        <title>{title ? `${title} · PureTelemetry` : 'PureTelemetry'}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#1E1F22" />
      </Head>

      <div
        style={{
          minHeight: '100dvh',
          background: 'var(--bg)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Top bar */}
        <header
          style={{
            height: 52,
            background: 'var(--deep)',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 16px',
            position: 'sticky',
            top: 0,
            zIndex: 50,
            paddingTop: 'env(safe-area-inset-top)',
          }}
        >
          {/* Brand */}
          <div
            style={{
              fontFamily: 'Rajdhani',
              fontWeight: 700,
              fontSize: 17,
              letterSpacing: '0.06em',
            }}
          >
            <span style={{ color: 'var(--volt)' }}>PURE</span>
            <span style={{ color: 'var(--text-secondary)' }}>TELEMETRY</span>
          </div>

          {/* Page title */}
          {!hideHeader && title && (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                transform: 'translateX(-50%)',
                fontFamily: 'Rajdhani',
                fontWeight: 600,
                fontSize: 15,
                letterSpacing: '0.06em',
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
              }}
            >
              {title}
            </div>
          )}

          {/* Right actions slot */}
          <div style={{ width: 60 }} />
        </header>

        {/* Page content */}
        <main
          style={{
            flex: 1,
            padding: '16px 16px 80px',
            maxWidth: 768,
            width: '100%',
            margin: '0 auto',
          }}
        >
          {children}
        </main>

        {/* Bottom navigation */}
        <BottomNav onMenuOpen={() => setMenuOpen(true)} />

        {/* Hamburger slide-in */}
        <HamburgerMenu isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
      </div>
    </>
  )
}
