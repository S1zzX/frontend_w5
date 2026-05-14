import { defineStore } from 'pinia'
import axios from 'axios'

const API = 'http://localhost:8000/api/dsn'
const POLL_INTERVAL = 60_000 // 60 seconds

export const useDsnStore = defineStore('dsn', {
  state: () => ({
    ephemeris: null,   // { sun, earth, moon, orion }
    dsnNow:    null,   // { dishes[], stations[] }
    loading:   false,
    error:     null,
    lastUpdate: null,
    _timer:    null,
  }),

  getters: {
    stations: (s) => s.dsnNow?.stations ?? [],
    dishes:   (s) => s.dsnNow?.dishes   ?? [],
    bodies:   (s) => s.ephemeris        ?? {},
  },

  actions: {
    async fetchAll() {
      this.loading = true
      this.error   = null
      try {
        const [ephem, dsn] = await Promise.all([
          axios.get(`${API}/ephemeris/`),
          axios.get(`${API}/now/`),
        ])
        this.ephemeris  = ephem.data
        this.dsnNow     = dsn.data
        this.lastUpdate = new Date()
      } catch (err) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },

    startPolling() {
      this.fetchAll()
      this._timer = setInterval(() => this.fetchAll(), POLL_INTERVAL)
    },

    stopPolling() {
      if (this._timer) {
        clearInterval(this._timer)
        this._timer = null
      }
    },
  },
})
