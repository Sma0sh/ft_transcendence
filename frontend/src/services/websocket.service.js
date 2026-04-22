export const buildWebSocketURL = (path, token) => {
  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
  const host = window.location.host
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const baseUrl = `${protocol}://${host}${normalizedPath}`
  if (!token) return baseUrl
  return `${baseUrl}?token=${encodeURIComponent(token)}`
}

export const connectProjectSocket = ({ projectId, token, onMessage, onOpen, onClose, onError }) => {
  if (!projectId) return null
  const url = buildWebSocketURL(`/ws/projects/${projectId}/`, token)
  const socket = new WebSocket(url)

  socket.onopen = () => {
    if (onOpen) onOpen()
  }

  socket.onmessage = (event) => {
    try {
      const parsed = JSON.parse(event.data)
      if (onMessage) onMessage(parsed)
    } catch (error) {
      console.error('Invalid websocket payload', error)
    }
  }

  socket.onerror = (event) => {
    if (onError) onError(event)
  }

  socket.onclose = (event) => {
    if (onClose) onClose(event)
  }

  return socket
}