import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
})

// intercept requests to attach the token and enforce trailing slashes
api.interceptors.request.use(
  (config) => {
    // enforce trailing slash (unless it has query parameters)
    // i discovered django is very picky about this.
    // tests with non trailing slash on postman failed horribly
    if (!config.url.endsWith('/') && !config.url.includes('?')) {
      config.url += '/'
    }

    // attach JWT token if it exists
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error),
)

export default api
