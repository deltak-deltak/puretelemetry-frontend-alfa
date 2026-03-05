import Layout from '@/components/Layout'
import { withAuth } from '@/lib/auth'
import { useAuth } from '@/lib/auth'

function Settings() {
  const { user, logout } = useAuth()

  return (
    <Layout title="Settings">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Account */}
        <div className="surface-card" style={{ padding: '16px' }}>
          <div style={{ fontSize: 11, fontFamily: 'Rajdhani', fontWeight: 700, letterSpacing: '0.07em', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 12 }}>
            Account
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { label: 'Email', value: user?.email },
              { label: 'Plan', value: user?.plan?.toUpperCase() },
              { label: 'Base Currency', value: user?.base_currency },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>{label}</span>
                <span style={{ fontSize: 13, fontFamily: 'Rajdhani', fontWeight: 600 }}>{value || '—'}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Version */}
        <div className="surface-card" style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>Version</span>
          <span style={{ fontSize: 13, fontFamily: 'Rajdhani', color: 'var(--volt)' }}>v0.1.0 · Sprint 4</span>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          style={{
            width: '100%',
            padding: '14px',
            borderRadius: 10,
            border: '1px solid rgba(255,68,68,0.3)',
            background: 'rgba(255,68,68,0.08)',
            color: '#FF4444',
            fontFamily: 'Rajdhani',
            fontWeight: 700,
            fontSize: 15,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            marginTop: 8,
          }}
        >
          SIGN OUT
        </button>
      </div>
    </Layout>
  )
}

export default withAuth(Settings)
