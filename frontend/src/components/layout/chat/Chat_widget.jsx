import { useState, useEffect, useRef } from "react"
import { connectChatSocket, connectUserSocket } from "../../../services/websocket.service"
import { IconCloudFog } from '@tabler/icons-react'
import { getUserById } from "../../../services/api.service"
import Button from "../btn/Button"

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

async function apiFetchFriends() {
    const res = await fetch('/api/users/getFriends/', { headers: authHeader() })
    if (!res.ok) return []
    const data = await res.json()
    const currentId = JSON.parse(localStorage.getItem('user') || 'null')?.id
    const users = Array.isArray(data) ? data : (data.success ?? data.results ?? [])
    return users.filter(u => u && u.id !== currentId)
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
    const [sidebarVisible, setSidebarVisible] = useState(false)
    const currentUserId = useRef(null)
    const socketRef = useRef(null)
    const bottomRef = useRef(null)
    const [onlineUsers, setOnlineUsers] = useState(new Set())

    useEffect(() => {
        const stored = JSON.parse(localStorage.getItem('user') || 'null')
        if (stored?.id) currentUserId.current = stored.id
    }, [])

    useEffect(() => {
        let socket = null
        const t = setTimeout(() => {
            socket = connectUserSocket({
            onMessage: (data) => {
                if (data.type === 'online_users') {
                setOnlineUsers(new Set(data.userIds))
                }
                if (data.type === 'user_status') {
                setOnlineUsers(prev => {
                    const next = new Set(prev)
                    data.online ? next.add(data.userId) : next.delete(data.userId)
                    return next
                })
                }
            },
            })
        }, 0)

        return () => {
            clearTimeout(t)
            socket?.close()
        }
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

        const managed = connectChatSocket({
            chatId: selectedChat.id,
            onMessage: (data) => {
                if (data.type === 'chat.message') {
                    setMessages(prev => [...prev, data])
                }
            },
        })

        socketRef.current = managed
        return () => managed.close()
    }, [selectedChat?.id])

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    useEffect(() => {
        const handler = () => setOpen(true)
        window.addEventListener('open-chat', handler)
        return () => window.removeEventListener('open-chat', handler)
    }, [])

    function status(userId) {
        const isOnline = onlineUsers.has(userId)
        return (
            <IconCloudFog size={16} className={`${isOnline ? "text-green-500" : "text-gray-500"}`} />
        )
    }

    const handleOpenPicker = async () => {
        setPicking(true)
        setUsersLoading(true)
        const users = await apiFetchFriends()
        setEnterpriseUsers(users)              
        setUsersLoading(false)
    }

    const handleSelectUser = async (user) => {
        setPicking(false)

        // If a chat with this friend already exists, open it
        const existing = chats.find(
            c => c.other_user?.id === user.id
        )
        if (existing) {
            setSelectedChat(existing)
            setSidebarVisible(false)
            return
        }

        // if no create it
        const chat = await apiStartChat(user.id)
        if (!chat) return
        setChats(prev => [chat, ...prev])
        setSelectedChat(chat)
        setSidebarVisible(false)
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

    if (!open) return null

    return (
        <>
            <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setOpen(false)} />
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
                <div className="flex w-full h-full max-w-7xl max-h-[85vh] bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden relative">

                    <div 
                        className={` flex-col shrink-0 border-r border-slate-700 bg-slate-900 transition-all duration-300 overflow-hidden ${sidebarVisible ? 'w-48' : 'w-0 border-r-0'} 
                        md:w-48 md:flex md:border-r`}
                    >
                        <div className="w-48">
                            <div className="flex items-center justify-between px-3 py-3 border-b border-slate-700">
                                <span className="text-slate-100 text-sm font-medium">
                                    {picking ? 'Saved Contacts' : 'Chats'}
                                </span>

                                <button
                                    onClick={() => picking ? setPicking(false) : handleOpenPicker()}
                                    className="w-7 h-7 flex items-center justify-center rounded border border-slate-600 text-slate-400 hover:text-white hover:border-slate-400 transition-colors text-lg"
                                >
                                    {picking ? '✕' : '+'}
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto">
                                {picking ? (
                                    <>
                                        {usersLoading && <p className="px-3 py-3 text-xs text-slate-500">Loading…</p>}
                                        {!usersLoading && enterpriseUsers.length === 0 && (
                                            <p className="px-3 py-3 text-xs text-slate-500">No users found.</p>
                                        )}
                                        {enterpriseUsers.map(user => (
                                            <button
                                                key={user.id}
                                                className="w-full flex items-center gap-2 text-left px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                                                onClick={() => { handleSelectUser(user); setSidebarVisible(false) }}
                                            >
                                                <span>{userDisplayName(user)}</span>
                                                {status(user.id)}
                                            </button>
                                        ))}
                                    </>
                                ) : (
                                    <>
                                        {chats.length === 0 && (
                                            <p className="px-3 py-3 text-xs text-slate-500">
                                                No chats yet. Press <strong>+</strong> to start one.
                                            </p>
                                        )}
                                        {chats.map(chat => (
                                            <button
                                                key={chat.id}
                                                onClick={() => { setSelectedChat(chat); setSidebarVisible(false) }}
                                                className={`w-full flex items-center gap-2 text-left px-3 py-2 text-xs transition-colors ${
                                                    selectedChat?.id === chat.id
                                                        ? 'bg-indigo-500/20 text-indigo-300'
                                                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                                }`}
                                            >
                                                <span>{chatDisplayName(chat)}</span>
                                                {chat.other_user ? status(chat.other_user.id) : null}
                                            </button>
                                        ))}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    
                    <button
                        onClick={() => setSidebarVisible(!sidebarVisible)}
                        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white transition-all duration-300 rounded-r-lg px-1 py-3 text-xs md:hidden"
                        style={{ left: sidebarVisible ? '192px' : '0px' }}
                    >
                        {sidebarVisible ? '‹' : '›'}
                    </button>

                    <div className="flex-1 flex flex-col overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
                            <h3 className="text-slate-100 text-sm font-medium truncate w-full flex items-center justify-between">
                                {selectedChat ? (
                                    <>

                                        <span className="truncate">
                                            {chatDisplayName(selectedChat)}
                                        </span>
                                            {status(selectedChat.other_user?.id)}

                                    </>
                                    ) : (
                                        "Select a chat"
                                    )}
                            </h3>

                            <button
                                className="text-slate-500 hover:text-slate-300 text-sm transition-colors ml-2"
                                onClick={() => setOpen(false)}
                            >
                                ✕
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-2">
                            {!selectedChat && (
                                <p className="text-slate-500 text-sm m-auto text-center">
                                    <span className="sm:hidden">Press <strong>›</strong> to select a conversation.</span>
                                    <span className="hidden sm:inline">Select a conversation.</span>
                                </p>
                            )}
                            {messages.map((msg, i) => {
                                const isMe = msg.sender?.id === currentUserId.current

                                return (
                                    <div
                                        key={msg.id ?? i}
                                        className={`max-w-[75%] px-3 py-2 rounded-lg text-sm ${
                                            isMe
                                            ? 'bg-indigo-500 text-white self-end'
                                            : 'bg-slate-700 text-slate-200 self-start'
                                        }`}
                                    >
                                        {msg.content}
                                    </div>
                                )
                            })}
                            <div ref={bottomRef} />
                        </div>

                        <div className="flex gap-2 px-4 py-4 border-t border-slate-700">
                            <input
                                type="text"
                                placeholder="Type a message..."
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                disabled={!selectedChat}
                                className="flex-1 bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-slate-500 transition-colors disabled:opacity-50"
                            />

                            <button
                                onClick={handleSend}
                                disabled={!selectedChat}
                                className=" bg-blue-600 text-white hover:bg-blue-500 px-4 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Send
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default ChatWidget
