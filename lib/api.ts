/**
 * PureTelemetry API client
 * Axios instance + JWT interceptor + token refresh logic
 */

import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// ---------------------------------------------------------------------------
// Token storage (httpOnly cookie is ideal; for now localStorage as fallback)
// ---------------------------------------------------------------------------

export const getAccessToken = (): string | null => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('pt_access_token')
}

export const getRefreshToken = (): string | null => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('pt_refresh_token')
}

export const setTokens = (access: string, refresh: string) => {
  localStorage.setItem('pt_access_token', access)
  localStorage.setItem('pt_refresh_token', refresh)
}

export const clearTokens = () => {
  localStorage.removeItem('pt_access_token')
  localStorage.removeItem('pt_refresh_token')
}

// ---------------------------------------------------------------------------
// Axios instance
// ---------------------------------------------------------------------------

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

// Request interceptor — inject access token
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken()
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor — refresh on 401
let isRefreshing = false
let failedQueue: Array<{ resolve: (v: string) => void; reject: (e: unknown) => void }> = []

const processQueue = (error: unknown, token: string | null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error)
    else resolve(token as string)
  })
  failedQueue = []
}

api.interceptors.response.use(
  (res: AxiosResponse) => res,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return api(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      const refreshToken = getRefreshToken()
      if (!refreshToken) {
        clearTokens()
        window.location.href = '/auth/login'
        return Promise.reject(error)
      }

      try {
        const { data } = await axios.post(`${BASE_URL}/auth/refresh`, {
          refresh_token: refreshToken,
        })
        setTokens(data.access_token, data.refresh_token || refreshToken)
        processQueue(null, data.access_token)
        originalRequest.headers.Authorization = `Bearer ${data.access_token}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        clearTokens()
        window.location.href = '/auth/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

// ---------------------------------------------------------------------------
// Typed API calls
// ---------------------------------------------------------------------------

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', new URLSearchParams({ username: email, password }), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    }),
  register: (email: string, password: string) =>
    api.post('/auth/register', { email, password }),
  me: () => api.get('/auth/me'),
  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refresh_token: refreshToken }),
}

// Dashboard
export const dashboardApi = {
  get: () => api.get('/dashboard'),
}

// Positions
export const positionsApi = {
  list: (page = 1, page_size = 50) =>
    api.get('/positions', { params: { page, page_size } }),
}

// Options
export const optionsApi = {
  summary: () => api.get('/options/summary'),
  open: (params?: { underlying?: string; right?: string; expiring_within_days?: number }) =>
    api.get('/options/open', { params }),
  closedPL: (params?: { underlying?: string; year?: number }) =>
    api.get('/options/closed-pl', { params }),
  expiring: (within_days = 30) =>
    api.get('/options/expiring', { params: { within_days } }),
}

// Dividends
export const dividendsApi = {
  summary: () => api.get('/dividends/summary'),
}

// Imports
export const importsApi = {
  previewIBKR: (file: File, userId: number) => {
    const form = new FormData()
    form.append('file', file)
    return api.post(`/imports/ibkr/preview?user_id=${userId}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  importIBKR: (file: File, userId: number) => {
    const form = new FormData()
    form.append('file', file)
    return api.post(`/imports/ibkr?user_id=${userId}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  previewT212: (file: File, userId: number) => {
    const form = new FormData()
    form.append('file', file)
    return api.post(`/imports/t212/preview?user_id=${userId}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  importT212: (file: File, userId: number) => {
    const form = new FormData()
    form.append('file', file)
    return api.post(`/imports/t212?user_id=${userId}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

// Market data
export const marketApi = {
  refreshPrices: () => api.post('/market-data/refresh-prices'),
}

// Transactions
export const transactionsApi = {
  list: (params?: { page?: number; page_size?: number; ticker?: string }) =>
    api.get('/transactions', { params }),
}

// Statements
export const statementsApi = {
  list: () => api.get('/statements'),
}

export default api
