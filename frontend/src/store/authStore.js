import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '@/utils/api'
import { getDefaultRouteForRole } from '@/constants/roles'

// ─────────────────────────────────────────────────────────────
// Auth Store — manages authentication state across the app.
// The access token is persisted to localStorage via zustand/persist.
// ─────────────────────────────────────────────────────────────

const useAuthStore = create(
  persist(
    (set, get) => ({
      /** @type {{ id: string, email: string, full_name: string, role: string, organization_id: string|null } | null} */
      user: null,
      /** @type {string|null} */
      accessToken: null,
      /** @type {boolean} */
      isAuthenticated: false,
      /** @type {boolean} True while login/initAuth network calls are in-flight */
      isLoading: false,
      /** @type {string|null} Last auth error message */
      error: null,

      // ── Actions ──────────────────────────────────────────────

      /**
       * Log in with email + password. On success stores token + user.
       * @param {string} email
       * @param {string} password
       * @returns {Promise<string>} Resolves with the redirect path for the role.
       */
      login: async (email, password) => {
        set({ isLoading: true, error: null })
        try {
          const { data } = await api.post('/auth/login/', { email, password })
          const { access, user } = data

          // Persist token to localStorage so api.js interceptor can read it
          localStorage.setItem('accessToken', access)

          set({
            accessToken: access,
            user,
            isAuthenticated: true,
            isLoading: false,
          })

          return getDefaultRouteForRole(user.role)
        } catch (err) {
          const message =
            err.response?.data?.detail ||
            err.response?.data?.non_field_errors?.[0] ||
            'Invalid credentials. Please try again.'
          set({ isLoading: false, error: message })
          throw new Error(message)
        }
      },

      /**
       * Log out: clear state + localStorage, redirect to /login.
       */
      logout: () => {
        localStorage.removeItem('accessToken')
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          error: null,
        })
        window.location.href = '/login'
      },

      /**
       * Manually set the current user (e.g. after profile update).
       * @param {{ id: string, email: string, full_name: string, role: string, organization_id: string|null }} user
       */
      setUser: (user) => set({ user }),

      /**
       * Manually update the access token (e.g. after token refresh).
       * @param {string} token
       */
      setToken: (token) => {
        localStorage.setItem('accessToken', token)
        set({ accessToken: token })
      },

      /**
       * Called once on app boot (App.jsx useEffect).
       * Reads the token from localStorage and validates it by calling /auth/me/.
       * If valid, restores the session; otherwise clears everything.
       */
      initializeAuth: async () => {
        const token = localStorage.getItem('accessToken')
        if (!token) {
          set({ isLoading: false })
          return
        }

        set({ isLoading: true })
        try {
          const { data: user } = await api.get('/auth/me/')
          set({
            user,
            accessToken: token,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch {
          // Token is invalid or expired — clear everything silently
          localStorage.removeItem('accessToken')
          set({
            user: null,
            accessToken: null,
            isAuthenticated: false,
            isLoading: false,
          })
        }
      },

      /** Clear any stored error message */
      clearError: () => set({ error: null }),
    }),
    {
      name: 'feenest-auth',           // localStorage key
      partialize: (state) => ({       // only persist the token
        accessToken: state.accessToken,
      }),
    }
  )
)

export default useAuthStore
