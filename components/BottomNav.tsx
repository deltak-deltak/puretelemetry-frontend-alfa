/**
 * BottomNav — mobile-first bottom navigation bar
 * 4 main tabs + hamburger
 */

import { useRouter } from 'next/router'

interface NavItem {
  path: string
  label: string
  icon: string
}

const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Dashboard', icon: '📊' },
  { path: '/positions', label: 'Positions', icon: '📈' },
  { path: '/options', label: 'Options', icon: '🎯' },
  { path: '/performance', label: 'Performance', icon: '⚡' },
]

interface BottomNavProps {
  onMenuOpen: () => void
}

export default function BottomNav({ onMenuOpen }: BottomNavProps) {
  const router = useRouter()

  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'var(--deep)',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'stretch',
        zIndex: 100,
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {NAV_ITEMS.map(({ path, label, icon }) => {
        const isActive = router.pathname === path
        return (
          <button
            key={path}
            onClick={() => router.push(path)}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '10px 4px 8px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              position: 'relative',
              transition: 'opacity 0.15s',
              minHeight: 56,
            }}
          >
            {/* Active indicator */}
            {isActive && (
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 24,
                  height: 2,
                  background: 'var(--volt)',
                  borderRadius: '0 0 2px 2px',
                  boxShadow: '0 0 8px rgba(215,255,0,0.6)',
                }}
              />
            )}

            <span style={{ fontSize: 18, marginBottom: 3 }}>{icon}</span>
            <span
              style={{
                fontSize: 9,
                fontFamily: 'Rajdhani',
                fontWeight: 700,
                letterSpacing: '0.07em',
                textTransform: 'uppercase',
                color: isActive ? 'var(--volt)' : 'var(--text-secondary)',
                transition: 'color 0.15s',
              }}
            >
              {label}
            </span>
          </button>
        )
      })}

      {/* Hamburger */}
      <button
        onClick={onMenuOpen}
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '10px 4px 8px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          minHeight: 56,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, marginBottom: 3 }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: i === 1 ? 14 : 18,
                height: 2,
                background: 'var(--text-secondary)',
                borderRadius: 1,
              }}
            />
          ))}
        </div>
        <span
          style={{
            fontSize: 9,
            fontFamily: 'Rajdhani',
            fontWeight: 700,
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
            color: 'var(--text-secondary)',
          }}
        >
          Menu
        </span>
      </button>
    </nav>
  )
}
