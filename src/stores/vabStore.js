import { defineStore } from 'pinia'
import axios from 'axios'

// you will need to change this to 'http://localhost:8000/api'
const API_BASE_URL = 'http://localhost:8000/api/catalog'

// Helper to get auth token
const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token')
  return {
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    },
  }
}

export const useVabStore = defineStore('vab', {
  state: () => ({
    parts: [], // The full catalog from Django
    selectedPart: null, // The currently viewed part
    cart: [], // The user's VAB cart items
    isLoading: false,
    error: null,

    // THESE MUST BE DECLARED FOR PAGINATION TO WORK:
    totalCount: 0,
    currentPage: 1,
    hasNext: false,
    hasPrevious: false,
  }),

  actions: {
    selectPart(part) {
      this.selectedPart = part
    },

    // --- CATALOG DATA ---
    async fetchParts(params = {}) {
      this.isLoading = true
      try {
        // Track the page we are requesting (defaulting to 1)
        const page = params.page || 1
        const response = await axios.get(`${API_BASE_URL}/parts/`, { params })

        console.log('DRF API RESPONSE:', response.data)

        // Handle DRF pagination (results) vs flat arrays
        if (response.data && response.data.results) {
          this.parts = response.data.results
          this.totalCount = response.data.count
          this.hasNext = response.data.next !== null
          this.hasPrevious = response.data.previous !== null
        } else {
          // Fallback just in case pagination is turned off on the backend
          this.parts = response.data || []
          this.totalCount = this.parts.length
          this.hasNext = false
          this.hasPrevious = false
        }

        this.currentPage = page
      } catch (err) {
        console.error('Failed to fetch catalog:', err)
        this.error = 'Could not load hardware databank'
      } finally {
        this.isLoading = false
      }
    },

    // --- CART DATA (ACTIVE SYNC) ---
    async fetchCart() {
      this.isLoading = true
      try {
        const response = await axios.get(`${API_BASE_URL}/cart/`, getAuthHeaders())
        this.cart = response.data.items || []
      } catch (err) {
        console.error('Failed to fetch cart:', err)
        this.error = 'Could not load VAB Cart'
      } finally {
        this.isLoading = false
      }
    },

    async addToVab(part, quantity) {
      try {
        // 1. Send the POST request to Django CartDetailView
        await axios.post(
          `${API_BASE_URL}/cart/`,
          {
            part_id: part.id,
            quantity: quantity,
          },
          getAuthHeaders(),
        )

        // 2. Refresh local state to grab the new CartItemSerializer data
        await this.fetchCart()
      } catch (err) {
        console.error('Failed to add part to cart:', err)
      }
    },

    async updateQuantity(partId, newQuantity) {
      if (newQuantity <= 0) {
        return this.removeFromVab(partId)
      }

      try {
        // Optimistic UI update (makes the UI feel instant)
        const item = this.cart.find((i) => i.part.id === partId)
        if (item) item.quantity = newQuantity

        // Send the PATCH request to Django
        await axios.patch(
          `${API_BASE_URL}/cart/`,
          {
            part_id: partId,
            quantity: newQuantity,
          },
          getAuthHeaders(),
        )
      } catch (err) {
        console.error('Failed to update quantity:', err)
        await this.fetchCart() // Revert to database state on failure
      }
    },

    async removeFromVab(partId) {
      try {
        // Optimistic UI update
        this.cart = this.cart.filter((i) => i.part.id !== partId)

        // Send DELETE request to Django (requires 'data' wrapper for Axios deletes)
        await axios.delete(`${API_BASE_URL}/cart/`, {
          ...getAuthHeaders(),
          data: { part_id: partId },
        })
      } catch (err) {
        console.error('Failed to remove item:', err)
        await this.fetchCart() // Revert to database state on failure
      }
    },

    // --- CHECKOUT ---
    async checkoutCart(shippingAddress, contactEmail) {
      this.isLoading = true
      try {
        const response = await axios.post(
          `${API_BASE_URL}/checkout/`,
          {
            shipping_address: shippingAddress,
            contact_email: contactEmail,
          },
          getAuthHeaders(),
        )

        // Clear the local cart since Django emptied it upon creating the Order
        this.cart = []
        return response.data
      } catch (err) {
        console.error('Checkout failed:', err)
        throw err
      } finally {
        this.isLoading = false
      }
    },
  },
})
