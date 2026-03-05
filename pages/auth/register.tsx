/**
 * Register page
 */

import { useState, FormEvent } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { authApi, setTokens } from '@/lib/api'
import { useAuth } from '@/lib/auth'

export default function RegisterPage() {
  const { isAuthenticated } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (isAuthenticated) {
    router.push('/')
    return null
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (password !== password2) {
      setError('Passwords do not match')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    setSubmitting(true)
    setError(null)

    try {
      await authApi.register(email, password)
      // Auto-login after register
      const { data } = await authApi.login(email, password)
      setTokens(data.access_token, data.refresh_token)
      router.push('/')
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
      setError(detail || 'Registration failed')
    } finally {
      setSubmitting(false)
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '13px 14px',
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    color: 'var(--text-primary)',
    fontSize: 15,
    outline: 'none',
    fontFamily: 'Inter',
  }

  return (
    <>
      <Head>
        <title>Register · PureTelemetry</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </Head>

      <div
        style={{
          minHeight: '100dvh',
          background: 'var(--deep)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 20px',
        }}
      >
        <div style={{ width: '100%', maxWidth: 380 }}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 28, letterSpacing: '0.08em', marginBottom: 6 }}>
              <span style={{ color: 'var(--volt)' }}>PURE</span>
              <span style={{ color: 'var(--text-primary)' }}>TELEMETRY</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', fontFamily: 'Rajdhani' }}>
              Create your account
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { label: 'Email', value: email, setter: setEmail, type: 'email', placeholder: 'you@example.com' },
              { label: 'Password', value: password, setter: setPassword, type: 'password', placeholder: '••••••••' },
              { label: 'Confirm Password', value: password2, setter: setPassword2, type: 'password', placeholder: '••••••••' },
            ].map(({ label, value, setter, type, placeholder }) => (
              <div key={label}>
                <label style={{ display: 'block', fontSize: 11, fontFamily: 'Rajdhani', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: 6 }}>
                  {label}
                </label>
                <input
                  type={type}
                  value={value}
                  onChange={(e) => setter(e.target.value)}
                  placeholder={placeholder}
                  style={inputStyle}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--volt)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
                />
              </div>
            ))}

            {error && (
              <div style={{ padding: '10px 14px', background: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.3)', borderRadius: 8, fontSize: 13, color: '#FF4444' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              style={{ padding: '14px', borderRadius: 10, border: 'none', background: submitting ? 'rgba(215,255,0,0.25)' : 'var(--volt)', color: submitting ? 'rgba(0,0,0,0.35)' : '#000', fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 15, letterSpacing: '0.07em', textTransform: 'uppercase', cursor: submitting ? 'not-allowed' : 'pointer', marginTop: 4 }}
            >
              {submitting ? 'CREATING...' : 'CREATE ACCOUNT →'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Already have an account?{' '}
              <Link href="/auth/login" style={{ color: 'var(--volt)', textDecoration: 'none', fontFamily: 'Rajdhani', fontWeight: 600 }}>
                Sign in
              </Link>
            </span>
          </div>
        </div>
      </div>
    </>
  )
}
