import axios from 'axios'

// ─────────────────────────────────────────────────────────────
// Axios instance — all API calls must use this, never raw axios.
// ─────────────────────────────────────────────────────────────

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // 15 s timeout
})

// ── Request Interceptor ───────────────────────────────────────
// Attach the JWT access token to every request if it exists.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ── Response Interceptor ──────────────────────────────────────
// Handle 401 Unauthorized globally: clear session and redirect.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Remove stored token and redirect to login.
      // We import lazily to avoid circular dependency with authStore.
      localStorage.removeItem('accessToken')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
