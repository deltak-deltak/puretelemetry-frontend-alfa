'use client'

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { authApi, tokenStorage } from './api'
import { User } from '@/types/api'

interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchMe = useCallback(async () => {
    try {
      const { data } = await authApi.me()
      setUser(data)
    } catch {
      setUser(null)
      tokenStorage.clear()
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const token = tokenStorage.getAccess()
    if (token) {
      fetchMe()
    } else {
      setLoading(false)
    }
  }, [fetchMe])

  const login = async (email: string, password: string) => {
    const { data } = await authApi.login(email, password)
    tokenStorage.set(data.access_token, data.refresh_token)
    await fetchMe()
  }

  const register = async (email: string, password: string) => {
    const { data } = await authApi.register(email, password)
    tokenStorage.set(data.access_token, data.refresh_token)
    await fetchMe()
  }

  const logout = () => {
    tokenStorage.clear()
    setUser(null)
    window.location.href = '/auth/login'
  }

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      register,
      logout,
      isAuthenticated: !!user,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
