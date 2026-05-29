export const buildWebSocketURL = (path, token) => {
  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
  const host = window.location.host
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const baseUrl = `${protocol}://${host}${normalizedPath}`
  if (!token) return baseUrl
  return `${baseUrl}?token=${encodeURIComponent(token)}`
}

const RECONNECT_DELAY_MS = 3000
const PING_INTERVAL_MS = 30000
const NO_RETRY_CODES = new Set([1000, 4403])

const isTokenExpired = (token) => {
  if (!token) return true
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(base64))
    return Date.now() / 1000 >= payload.exp
  } catch {
    return true
  }
}

const createManagedSocket = ({ getUrl, onMessage, onOpen, onClose, onError }) => {
  let socket = null
  let destroyed = false
  let reconnectTimeout = null
  let pingInterval = null

  const connect = () => {
    if (destroyed) return

    const token = localStorage.getItem('authToken')
    if (isTokenExpired(token)) {
      reconnectTimeout = setTimeout(connect, 1000)
      return
    }

    socket = new WebSocket(getUrl())

    socket.onopen = () => {
      pingInterval = setInterval(() => {
        if (socket && socket.readyState === WebSocket.OPEN) {
          socket.send(JSON.stringify({ type: 'ping' }))
        }
      }, PING_INTERVAL_MS)
      if (onOpen) onOpen()
    }

    socket.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data)
        if (parsed.type === 'pong') return
        if (onMessage) onMessage(parsed)
      } catch (error) {
        console.error('Invalid websocket payload', error)
      }
    }

    socket.onerror = (event) => { if (onError) onError(event) }

    socket.onclose = (event) => {
      clearInterval(pingInterval)
      pingInterval = null
      if (onClose) onClose(event)
      if (!destroyed && !NO_RETRY_CODES.has(event.code)) {
        reconnectTimeout = setTimeout(connect, RECONNECT_DELAY_MS)
      }
    }
  }

  connect()

  return {
    close: () => {
      destroyed = true
      clearTimeout(reconnectTimeout)
      clearInterval(pingInterval)
      if (socket) socket.close()
    },
  }
}

export const connectProjectSocket = ({ projectId, onMessage, onOpen, onClose, onError }) => {
  if (!projectId) return null
  return createManagedSocket({
    getUrl: () => buildWebSocketURL(`/ws/projects/${projectId}/`, localStorage.getItem('authToken')),
    onMessage, onOpen, onClose, onError,
  })
}

export const connectChatSocket = ({ chatId, onMessage, onOpen, onClose, onError }) => {
  if (!chatId) return null
  return createManagedSocket({
    getUrl: () => buildWebSocketURL(`/ws/chats/${chatId}/`, localStorage.getItem('authToken')),
    onMessage, onOpen, onClose, onError,
  })
}

export const connectUserSocket = ({ onMessage, onOpen, onClose, onError }) => {
  return createManagedSocket({
    getUrl: () => buildWebSocketURL('/ws/users/me/', localStorage.getItem('authToken')),
    onMessage, onOpen, onClose, onError,
  })
}
