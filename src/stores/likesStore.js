import { defineStore } from 'pinia'

const STORAGE_KEY = 'vab_liked_parts'

function load() {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'))
  } catch {
    return new Set()
  }
}

function save(set) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]))
}

export const useLikesStore = defineStore('likes', {
  state: () => ({
    liked: load(),        // Set<partId>
    counts: {},           // { [partId]: number } — in-memory tally
  }),

  getters: {
    isLiked: (state) => (partId) => state.liked.has(partId),
    likeCount: (state) => (partId) => state.counts[partId] ?? 0,
  },

  actions: {
    // Seed counts from the parts array so the sort has numbers to work with
    seedCounts(parts) {
      parts.forEach((p) => {
        if (!(p.id in this.counts)) {
          this.counts[p.id] = 0
        }
      })
    },

    toggle(partId) {
      if (this.liked.has(partId)) {
        this.liked.delete(partId)
        this.counts[partId] = Math.max(0, (this.counts[partId] ?? 1) - 1)
      } else {
        this.liked.add(partId)
        this.counts[partId] = (this.counts[partId] ?? 0) + 1
      }
      save(this.liked)
      // Trigger reactivity — Pinia doesn't track Set mutations automatically
      this.liked = new Set(this.liked)
    },
  },
})
