import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// ─── Token storage (httpOnly cookies preferred — via API route proxy in prod) ─
// For dev convenience we use localStorage; replace with httpOnly cookies in prod.

export const tokenStorage = {
  getAccess: (): string | null => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem('pt_access_token')
  },
  getRefresh: (): string | null => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem('pt_refresh_token')
  },
  set: (access: string, refresh: string) => {
    localStorage.setItem('pt_access_token', access)
    localStorage.setItem('pt_refresh_token', refresh)
  },
  clear: () => {
    localStorage.removeItem('pt_access_token')
    localStorage.removeItem('pt_refresh_token')
  },
}

// ─── Axios instance ──────────────────────────────────────────────────────────

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
})

// Request: inject Bearer token
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStorage.getAccess()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response: on 401 try to refresh once
let isRefreshing = false
let failedQueue: Array<{
  resolve: (token: string) => void
  reject: (err: unknown) => void
}> = []

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error)
    else prom.resolve(token!)
  })
  failedQueue = []
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    if (error.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`
          return api(original)
        })
      }

      original._retry = true
      isRefreshing = true

      try {
        const refresh = tokenStorage.getRefresh()
        if (!refresh) throw new Error('No refresh token')

        const { data } = await axios.post(`${API_BASE}/auth/refresh`, {
          refresh_token: refresh,
        })
        tokenStorage.set(data.access_token, data.refresh_token ?? refresh)
        processQueue(null, data.access_token)
        original.headers.Authorization = `Bearer ${data.access_token}`
        return api(original)
      } catch (err) {
        processQueue(err, null)
        tokenStorage.clear()
        if (typeof window !== 'undefined') {
          window.location.href = '/auth/login'
        }
        return Promise.reject(err)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

// ─── API helpers ─────────────────────────────────────────────────────────────

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', new URLSearchParams({ username: email, password }), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    }),
  register: (email: string, password: string) =>
    api.post('/auth/register', { email, password }),
  me: () => api.get('/auth/me'),
  refresh: (refresh_token: string) =>
    api.post('/auth/refresh', { refresh_token }),
}

export const dashboardApi = {
  get: () => api.get('/dashboard'),
}

export const positionsApi = {
  list: (page = 1, pageSize = 50) =>
    api.get('/positions', { params: { page, page_size: pageSize } }),
}

export const optionsApi = {
  summary: () => api.get('/options/summary'),
  open: (params?: { underlying?: string; right?: string; expiring_within_days?: number }) =>
    api.get('/options/open', { params }),
  closedPl: (params?: { underlying?: string; year?: number }) =>
    api.get('/options/closed-pl', { params }),
  expiring: (within_days = 30) =>
    api.get('/options/expiring', { params: { within_days } }),
}

export const dividendsApi = {
  summary: () => api.get('/dividends/summary'),
}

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
    return api.post(`/imports/ibkr?user_id=${userId}&recalc_positions=true`, form, {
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
    return api.post(`/imports/t212?user_id=${userId}&recalc_positions=true`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  statements: () => api.get('/statements'),
}

export const transactionsApi = {
  list: (params?: { page?: number; page_size?: number; ticker?: string }) =>
    api.get('/transactions', { params }),
}
