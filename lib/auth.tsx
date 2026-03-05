/**
 * Auth context — user state + token management
 */

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { useRouter } from 'next/router'
import { authApi, setTokens, clearTokens, getAccessToken } from './api'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface User {
  id: number
  email: string
  base_currency: string
  plan: string
  is_active: boolean
}

interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  login: async () => {},
  logout: () => {},
  isAuthenticated: false,
})

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // Check existing token on mount
  useEffect(() => {
    const token = getAccessToken()
    if (!token) {
      setLoading(false)
      return
    }

    authApi.me()
      .then(({ data }) => setUser(data))
      .catch(() => clearTokens())
      .finally(() => setLoading(false))
  }, [])

  const login = async (email: string, password: string) => {
    const { data } = await authApi.login(email, password)
    setTokens(data.access_token, data.refresh_token)
    const { data: me } = await authApi.me()
    setUser(me)
    router.push('/')
  }

  const logout = () => {
    clearTokens()
    setUser(null)
    router.push('/auth/login')
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

// HOC for protected pages
export const withAuth = <P extends object>(Component: React.ComponentType<P>) => {
  const ProtectedComponent = (props: P) => {
    const { isAuthenticated, loading } = useAuth()
    const router = useRouter()

    useEffect(() => {
      if (!loading && !isAuthenticated) {
        router.push('/auth/login')
      }
    }, [isAuthenticated, loading, router])

    if (loading || !isAuthenticated) {
      return (
        <div className="flex items-center justify-center min-h-screen" style={{ background: 'var(--bg)' }}>
          <div className="flex flex-col items-center gap-3">
            <div
              className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
              style={{ borderColor: 'var(--volt)', borderTopColor: 'transparent' }}
            />
            <span style={{ color: 'var(--text-secondary)', fontFamily: 'Rajdhani', fontSize: 14 }}>
              LOADING
            </span>
          </div>
        </div>
      )
    }

    return <Component {...props} />
  }

  ProtectedComponent.displayName = `withAuth(${Component.displayName || Component.name})`
  return ProtectedComponent
}
