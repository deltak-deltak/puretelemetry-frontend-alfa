/**
 * Login page
 */

import { useState, FormEvent } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useAuth } from '@/lib/auth'
import { useRouter } from 'next/router'
import { useEffect } from 'react'

export default function LoginPage() {
  const { login, isAuthenticated, loading } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push('/')
    }
  }, [isAuthenticated, loading, router])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email || !password) return
    setSubmitting(true)
    setError(null)

    try {
      await login(email, password)
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
      setError(detail || 'Invalid email or password')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return null

  return (
    <>
      <Head>
        <title>Login · PureTelemetry</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#1E1F22" />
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
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background grid decoration */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `
              linear-gradient(rgba(215,255,0,0.025) 1px, transparent 1px),
              linear-gradient(90deg, rgba(215,255,0,0.025) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
            pointerEvents: 'none',
          }}
        />

        {/* Volt glow blob */}
        <div
          style={{
            position: 'absolute',
            top: '-10%',
            right: '-10%',
            width: 300,
            height: 300,
            background: 'radial-gradient(circle, rgba(215,255,0,0.06) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        {/* Card */}
        <div
          style={{
            width: '100%',
            maxWidth: 380,
            position: 'relative',
            zIndex: 1,
          }}
        >
          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div
              style={{
                fontFamily: 'Rajdhani',
                fontWeight: 700,
                fontSize: 28,
                letterSpacing: '0.08em',
                marginBottom: 6,
              }}
            >
              <span style={{ color: 'var(--volt)' }}>PURE</span>
              <span style={{ color: 'var(--text-primary)' }}>TELEMETRY</span>
            </div>
            <div
              style={{
                fontSize: 13,
                color: 'var(--text-secondary)',
                fontFamily: 'Rajdhani',
                letterSpacing: '0.04em',
              }}
            >
              Options · Portfolio · Precision
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Email */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: 11,
                  fontFamily: 'Rajdhani',
                  fontWeight: 700,
                  letterSpacing: '0.07em',
                  textTransform: 'uppercase',
                  color: 'var(--text-secondary)',
                  marginBottom: 6,
                }}
              >
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                style={{
                  width: '100%',
                  padding: '13px 14px',
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  color: 'var(--text-primary)',
                  fontSize: 15,
                  outline: 'none',
                  transition: 'border-color 0.15s',
                  fontFamily: 'Inter',
                }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--volt)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
              />
            </div>

            {/* Password */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: 11,
                  fontFamily: 'Rajdhani',
                  fontWeight: 700,
                  letterSpacing: '0.07em',
                  textTransform: 'uppercase',
                  color: 'var(--text-secondary)',
                  marginBottom: 6,
                }}
              >
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  style={{
                    width: '100%',
                    padding: '13px 44px 13px 14px',
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    color: 'var(--text-primary)',
                    fontSize: 15,
                    outline: 'none',
                    transition: 'border-color 0.15s',
                    fontFamily: 'Inter',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--volt)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-secondary)',
                    fontSize: 16,
                    padding: 4,
                  }}
                >
                  {showPassword ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div
                style={{
                  padding: '10px 14px',
                  background: 'rgba(255,68,68,0.1)',
                  border: '1px solid rgba(255,68,68,0.3)',
                  borderRadius: 8,
                  fontSize: 13,
                  color: '#FF4444',
                }}
              >
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || !email || !password}
              style={{
                padding: '14px',
                borderRadius: 10,
                border: 'none',
                background:
                  submitting || !email || !password
                    ? 'rgba(215,255,0,0.25)'
                    : 'var(--volt)',
                color:
                  submitting || !email || !password
                    ? 'rgba(0,0,0,0.35)'
                    : '#000',
                fontFamily: 'Rajdhani',
                fontWeight: 700,
                fontSize: 15,
                letterSpacing: '0.07em',
                textTransform: 'uppercase',
                cursor:
                  submitting || !email || !password ? 'not-allowed' : 'pointer',
                transition: 'all 0.15s',
                marginTop: 4,
              }}
            >
              {submitting ? 'SIGNING IN...' : 'SIGN IN →'}
            </button>
          </form>

          {/* Register link */}
          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              No account?{' '}
              <Link
                href="/auth/register"
                style={{ color: 'var(--volt)', textDecoration: 'none', fontFamily: 'Rajdhani', fontWeight: 600 }}
              >
                Register
              </Link>
            </span>
          </div>
        </div>
      </div>
    </>
  )
}
