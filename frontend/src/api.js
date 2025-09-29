import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

function getStoredTokens() {
  try {
    const raw = localStorage.getItem('authTokens')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function setStoredTokens(tokens) {
  if (!tokens) {
    localStorage.removeItem('authTokens')
    return
  }
  localStorage.setItem('authTokens', JSON.stringify(tokens))
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use((config) => {
  const tokens = getStoredTokens()
  if (tokens?.access) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${tokens.access}`
  }
  return config
})

let isRefreshing = false
let pendingRequests = []

async function refreshToken() {
  const tokens = getStoredTokens()
  if (!tokens?.refresh) throw new Error('No refresh token')
  const resp = await axios.post(
    (import.meta.env.VITE_API_REFRESH_URL || 'http://localhost:8000/api/token/refresh'),
    { refresh: tokens.refresh }
  )
  const newTokens = { ...tokens, access: resp.data.access }
  setStoredTokens(newTokens)
  return newTokens.access
}

api.interceptors.response.use(
  (resp) => resp,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingRequests.push({ resolve, reject })
        })
          .then((token) => {
            original.headers.Authorization = `Bearer ${token}`
            return api(original)
          })
      }

      original._retry = true
      isRefreshing = true
      try {
        const newAccess = await refreshToken()
        pendingRequests.forEach((p) => p.resolve(newAccess))
        pendingRequests = []
        original.headers.Authorization = `Bearer ${newAccess}`
        return api(original)
      } catch (e) {
        pendingRequests.forEach((p) => p.reject(e))
        pendingRequests = []
        setStoredTokens(null)
        return Promise.reject(e)
      } finally {
        isRefreshing = false
      }
    }
    return Promise.reject(error)
  }
)

// Auth helpers
export async function login(username, password) {
  const resp = await axios.post(
    (import.meta.env.VITE_API_LOGIN_URL || 'http://localhost:8000/api/login'),
    { username, password },
    { headers: { 'Content-Type': 'application/json' } }
  )
  const tokens = { access: resp.data.access, refresh: resp.data.refresh }
  setStoredTokens(tokens)
  return tokens
}

export async function registerUser(payload) {
  const resp = await api.post('/register/', payload)
  return resp.data
}

export function logout() {
  setStoredTokens(null)
}

// ToDo endpoints
export async function fetchTodos(params) {
  const resp = await api.get('/todos/', { params })
  return resp.data
}

export async function createTodo(payload) {
  const resp = await api.post('/todos/', payload)
  return resp.data
}

export async function updateTodo(id, payload) {
  const resp = await api.patch(`/todos/${id}/`, payload)
  return resp.data
}

export async function deleteTodo(id) {
  const resp = await api.delete(`/todos/${id}/`)
  return resp.data
}


