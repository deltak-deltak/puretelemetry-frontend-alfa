/**
 * HamburgerMenu — slide-in panel from right side
 */

import { useRouter } from 'next/router'
import { useAuth } from '@/lib/auth'

interface HamburgerMenuProps {
  isOpen: boolean
  onClose: () => void
}

interface MenuItem {
  path?: string
  label: string
  icon: string
  action?: () => void
  danger?: boolean
  divider?: boolean
}

export default function HamburgerMenu({ isOpen, onClose }: HamburgerMenuProps) {
  const router = useRouter()
  const { user, logout } = useAuth()

  const navigate = (path: string) => {
    router.push(path)
    onClose()
  }

  const menuItems: MenuItem[] = [
    { path: '/import', label: 'Import Data', icon: '📥' },
    { path: '/dividends', label: 'Dividends', icon: '💰' },
    { divider: true, label: '', icon: '' },
    { path: '/settings', label: 'Settings', icon: '⚙️' },
    {
      label: 'Logout',
      icon: '🚪',
      danger: true,
      action: () => {
        logout()
        onClose()
      },
    },
  ]

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.6)',
          zIndex: 200,
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          transition: 'opacity 0.25s ease',
          backdropFilter: 'blur(2px)',
        }}
      />

      {/* Panel */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: 280,
          background: 'var(--deep)',
          borderLeft: '1px solid var(--border)',
          zIndex: 300,
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          display: 'flex',
          flexDirection: 'column',
          paddingTop: 'env(safe-area-inset-top)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 20px 16px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'Rajdhani',
                fontWeight: 700,
                fontSize: 18,
                color: 'var(--volt)',
                letterSpacing: '0.05em',
                marginBottom: 2,
              }}
            >
              PURE<span style={{ color: 'var(--text-primary)' }}>TELEMETRY</span>
            </div>
            {user && (
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {user.email}
              </div>
            )}
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              width: 32,
              height: 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              fontSize: 16,
            }}
          >
            ✕
          </button>
        </div>

        {/* Menu items */}
        <div style={{ flex: 1, padding: '8px 0', overflowY: 'auto' }}>
          {menuItems.map((item, i) => {
            if (item.divider) {
              return (
                <div
                  key={`divider-${i}`}
                  style={{
                    height: 1,
                    background: 'var(--border)',
                    margin: '8px 20px',
                  }}
                />
              )
            }

            return (
              <button
                key={item.label}
                onClick={() => item.action ? item.action() : item.path && navigate(item.path)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 20px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: item.danger ? '#FF4444' : 'var(--text-primary)',
                  transition: 'background 0.15s',
                  textAlign: 'left',
                }}
                className="hover:bg-white/5"
              >
                <span style={{ fontSize: 20, width: 24, textAlign: 'center' }}>{item.icon}</span>
                <span
                  style={{
                    fontFamily: 'Rajdhani',
                    fontWeight: 600,
                    fontSize: 16,
                    letterSpacing: '0.03em',
                  }}
                >
                  {item.label}
                </span>
              </button>
            )
          })}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '12px 20px',
            borderTop: '1px solid var(--border)',
            paddingBottom: 'max(12px, env(safe-area-inset-bottom))',
          }}
        >
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-secondary)',
              fontFamily: 'Rajdhani',
              letterSpacing: '0.05em',
            }}
          >
            v0.1.0 · SPRINT 4
          </div>
        </div>
      </div>
    </>
  )
}
