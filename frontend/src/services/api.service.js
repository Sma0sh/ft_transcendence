const API_BASE = 'http://localhost:8000/api'

// Store token in localStorage
export const setToken = (token) => {
  localStorage.setItem('authToken', token)
}

export const getToken = () => {
  return localStorage.getItem('authToken')
}

export const clearToken = () => {
  localStorage.removeItem('authToken')
}

// Helper to get auth headers
const getAuthHeaders = () => {
  const token = getToken()
  const headers = { 'Content-Type': 'application/json' }
  if (token) {
    headers['Authorization'] = `Token ${token}`
  }
  return headers
}

// Get all workspaces for current user
export const getWorkspaces = async () => {
  try {
    const response = await fetch(`${API_BASE}/workspaces/`, {
      method: 'GET',
      headers: getAuthHeaders(),
    })

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`)
    }

    const data = await response.json()
    return Array.isArray(data) ? data : data.results || []
  } catch (error) {
    console.error('Failed to fetch workspaces:', error)
    throw error
  }
}