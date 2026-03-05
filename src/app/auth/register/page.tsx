'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth'
import { Button } from '@/components/ui/Button'
import { AxiosError } from 'axios'

export default function RegisterPage() {
  const { register } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!email || !password) return
    if (password.length < 8) {
      setError('Heslo musí mít alespoň 8 znaků')
      return
    }
    setLoading(true)
    setError(null)
    try {
      await register(email, password)
      router.push('/')
    } catch (err) {
      const e = err as AxiosError<{ detail?: string }>
      setError(e?.response?.data?.detail ?? 'Registrace selhala')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center px-6 py-12">
      <div className="mb-10 text-center animate-fade-up">
        <div className="font-display font-bold text-4xl text-text-primary tracking-tight mb-1">
          Pure<span className="text-volt">Telemetry</span>
        </div>
        <div className="text-text-secondary text-sm font-body">Vytvoř si účet</div>
      </div>

      <div
        className="w-full max-w-sm bg-surface rounded-2xl border border-border-subtle p-6 flex flex-col gap-5 opacity-0 animate-fade-up"
        style={{ animationDelay: '0.1s', animationFillMode: 'forwards' }}
      >
        <div>
          <h1 className="font-display font-bold text-2xl text-text-primary">Registrace</h1>
          <p className="text-sm text-text-secondary font-body mt-0.5">Heslo min. 8 znaků</p>
        </div>

        <div className="flex flex-col gap-3">
          <div>
            <label className="text-xs text-text-secondary uppercase tracking-wider block mb-1.5 font-body">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ondra@example.com"
              className="w-full bg-deep border border-border-subtle rounded-xl px-4 py-3 text-text-primary font-body text-sm placeholder:text-text-secondary/50 focus:border-volt/50 focus:outline-none transition-colors"
            />
          </div>
          <div>
            <label className="text-xs text-text-secondary uppercase tracking-wider block mb-1.5 font-body">Heslo</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Alespoň 8 znaků"
              className="w-full bg-deep border border-border-subtle rounded-xl px-4 py-3 text-text-primary font-body text-sm placeholder:text-text-secondary/50 focus:border-volt/50 focus:outline-none transition-colors"
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />
          </div>
        </div>

        {error && (
          <div className="bg-pl-neg/10 border border-pl-neg/30 rounded-xl px-4 py-3 text-pl-neg text-sm font-body">
            {error}
          </div>
        )}

        <Button variant="primary" fullWidth loading={loading} onClick={handleSubmit}>
          Vytvořit účet
        </Button>

        <p className="text-center text-sm text-text-secondary font-body">
          Máš účet?{' '}
          <Link href="/auth/login" className="text-volt hover:underline">
            Přihlásit se
          </Link>
        </p>
      </div>
    </div>
  )
}
