import { defineStore } from 'pinia'
import api from '../services/api'
import { useVabStore } from './vabStore'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('access_token') || null,
    username: localStorage.getItem('username') || null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    isAdmin: () => localStorage.getItem('is_admin') === 'true',
  },

  actions: {
    async login(username, password) {
      try {
        const response = await api.post('token', {
          username: username,
          password: password,
        })

        this.token = response.data.access
        this.username = username
        localStorage.setItem('access_token', response.data.access)
        localStorage.setItem('refresh_token', response.data.refresh)
        localStorage.setItem('username', username)

        // Hydrate the cart from the server for this user
        const vabStore = useVabStore()
        await vabStore.fetchCart()

        // Check admin status via profile endpoint
        try {
          const profileRes = await api.get('catalog/profile/')
          const isAdmin = profileRes.data.is_staff || false
          localStorage.setItem('is_admin', String(isAdmin))
        } catch { /* non-critical */ }

        return true
      } catch (error) {
        console.error('Login failed:', error)
        return false
      }
    },

    logout() {
      this.token = null
      this.username = null
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('username')
      localStorage.removeItem('is_admin')

      // Clear the in-memory cart so another user's data isn't visible
      const vabStore = useVabStore()
      vabStore.cart = []
      vabStore.selectedPart = null
    },
  },
})
