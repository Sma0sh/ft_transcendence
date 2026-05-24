import { useState, useEffect, useRef } from "react"
import "./Chat.css"
import { buildWebSocketURL } from "../../../services/websocket.service"

const authHeader = () => ({
    Authorization: `Bearer ${localStorage.getItem('authToken')}`,
    'Content-Type': 'application/json',
})

async function apiFetchChats() {
    const res = await fetch('/api/chats/', { headers: authHeader() })
    return res.ok ? res.json() : []
}

async function apiFetchMessages(chatId) {
    const res = await fetch(`/api/chats/${chatId}/messages/`, { headers: authHeader() })
    return res.ok ? res.json() : []
}

async function apiSendMessage(chatId, content) {
    await fetch('/api/chat/send/', {
        method: 'POST',
        headers: authHeader(),
        body: JSON.stringify({ chat_id: chatId, content }),
    })
}

async function apiStartChat(otherUserId) {
    const res = await fetch('/api/chats/', {
        method: 'POST',
        headers: authHeader(),
        body: JSON.stringify({ other_user_id: otherUserId }),
    })
    return res.ok ? res.json() : null
}

async function apiFetchEnterpriseUsers() {
    const res = await fetch('/api/enterprise_members/', { headers: authHeader() })
    if (!res.ok) return []
    const data = await res.json()
    const members = Array.isArray(data) ? data : (data.results ?? [])
    const currentId = JSON.parse(localStorage.getItem('user') || 'null')?.id
    return members.map(m => m.user).filter(u => u && u.id !== currentId)
}

function chatDisplayName(chat) {
    if (!chat?.other_user) return `Chat ${chat?.id ?? ''}`
    const { first_name, last_name } = chat.other_user
    return `${first_name} ${last_name}`.trim() || `Chat ${chat.id}`
}

function userDisplayName(user) {
    return `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() || user.email || `User ${user.id}`
}

function ChatWidget() {
    const [open, setOpen] = useState(false)
    const [chats, setChats] = useState([])
    const [selectedChat, setSelectedChat] = useState(null)
    const [messages, setMessages] = useState([])
    const [input, setInput] = useState("")
    const [picking, setPicking] = useState(false)
    const [enterpriseUsers, setEnterpriseUsers] = useState([])
    const [usersLoading, setUsersLoading] = useState(false)
    const currentUserId = useRef(null)
    const socketRef = useRef(null)
    const bottomRef = useRef(null)

    useEffect(() => {
        const stored = JSON.parse(localStorage.getItem('user') || 'null')
        if (stored?.id) currentUserId.current = stored.id
    }, [])

    useEffect(() => {
        if (!open) return
        apiFetchChats().then(setChats)
        const interval = setInterval(() => apiFetchChats().then(setChats), 5000)
        return () => clearInterval(interval)
    }, [open])

    useEffect(() => {
        if (!selectedChat) return

        apiFetchMessages(selectedChat.id).then(setMessages)

        if (socketRef.current) socketRef.current.close()

        const token = localStorage.getItem('authToken')
        const url = buildWebSocketURL(`/ws/chats/${selectedChat.id}/`, token)
        const ws = new WebSocket(url)

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data)
                if (data.type === 'chat.message') {
                    setMessages(prev => [...prev, data])
                }
            } catch {}
        }

        socketRef.current = ws
        return () => ws.close()
    }, [selectedChat?.id])

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const handleOpenPicker = async () => {
        setPicking(true)
        setUsersLoading(true)
        const users = await apiFetchEnterpriseUsers()
        setEnterpriseUsers(users)
        setUsersLoading(false)
    }

    const handleSelectUser = async (user) => {
        setPicking(false)
        const chat = await apiStartChat(user.id)
        if (!chat) return
        setChats(prev => prev.some(c => c.id === chat.id) ? prev : [chat, ...prev])
        setSelectedChat(chat)
    }

    const handleSend = async () => {
        const text = input.trim()
        if (!text || !selectedChat) return
        setInput("")
        await apiSendMessage(selectedChat.id, text)
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    if (!open) {
        return (
            <button className="chat-button" onClick={() => setOpen(true)}>
                Chat
            </button>
        )
    }

    return (
        <div className="chat-overlay">
            <div className="chat-window">

                <div className="chat-sidebar">
                    <div className="sidebar-header" style={{ justifyContent: 'space-between' }}>
                        <span>Chats</span>
                        <button
                            onClick={handleOpenPicker}
                            style={{ background: 'none', border: '1px solid black', width: 28, height: 28, cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            title="New chat"
                        >
                            +
                        </button>
                    </div>

                    <div className="chat-list">
                        {picking ? (
                            <>
                                <div style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <span style={{ fontSize: 13, fontWeight: 600 }}>New chat</span>
                                    <button onClick={() => setPicking(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: '#666' }}>✕</button>
                                </div>
                                {usersLoading && <p style={{ padding: '12px', fontSize: '13px', color: '#888' }}>Loading…</p>}
                                {!usersLoading && enterpriseUsers.length === 0 && (
                                    <p style={{ padding: '12px', fontSize: '13px', color: '#888' }}>No users found.</p>
                                )}
                                {enterpriseUsers.map(user => (
                                    <button
                                        key={user.id}
                                        className="chat-item"
                                        onClick={() => handleSelectUser(user)}
                                    >
                                        {userDisplayName(user)}
                                    </button>
                                ))}
                            </>
                        ) : (
                            <>
                                {chats.length === 0 && (
                                    <p style={{ padding: '12px', fontSize: '13px', color: '#888' }}>
                                        No chats yet. Press <strong>+</strong> to start one.
                                    </p>
                                )}
                                {chats.map(chat => (
                                    <button
                                        key={chat.id}
                                        className={`chat-item ${selectedChat?.id === chat.id ? 'active' : ''}`}
                                        onClick={() => setSelectedChat(chat)}
                                    >
                                        {chatDisplayName(chat)}
                                    </button>
                                ))}
                            </>
                        )}
                    </div>
                </div>

                <div className="chat-main">
                    <div className="chat-header">
                        <h3>
                            {selectedChat ? chatDisplayName(selectedChat) : 'Select a chat'}
                        </h3>
                        <button className="close-btn" onClick={() => setOpen(false)}>X</button>
                    </div>

                    <div className="chat-messages">
                        {!selectedChat && (
                            <p style={{ color: '#aaa', fontSize: '13px', margin: 'auto' }}>
                                Select a conversation or press <strong>+</strong> to start one.
                            </p>
                        )}
                        {messages.map((msg, i) => {
                            const isMe = msg.sender?.id === currentUserId.current
                            return (
                                <div key={msg.id ?? i} className={`message ${isMe ? 'user_us' : 'user_to'}`}>
                                    {msg.content}
                                </div>
                            )
                        })}
                        <div ref={bottomRef} />
                    </div>

                    <div className="chat-input">
                        <input
                            type="text"
                            placeholder="Type a message..."
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            disabled={!selectedChat}
                        />
                        <button onClick={handleSend} disabled={!selectedChat}>Send</button>
                    </div>
                </div>

            </div>
        </div>
    )
}

export default ChatWidget
