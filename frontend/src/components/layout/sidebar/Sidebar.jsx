import React from 'react'
import { useNavigate } from 'react-router-dom'
import { APP_NAME } from '../../../config'

const HomeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
    <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7A1 1 0 003 11h1v6a1 1 0 001 1h4v-4h2v4h4a1 1 0 001-1v-6h1a1 1 0 00.707-1.707l-7-7z" />
  </svg>
)

const baseNavItems = [
  { label: 'Workspaces', path: '/workspaces' },
  { label: 'Projects',   path: '/projects' },
  { label: 'Tasks',      path: '/tasks' },
  { label: 'Profile',    path: '/profile' },
]

function Sidebar({ user, onLogout, onClose}) {
  const enterpriseName = user?.contextLists?.enterprises?.[0]?.name || 'Enterprise'
  const navItems = [
    { label: enterpriseName, path: '/enterprise', icon: HomeIcon },
    ...baseNavItems,
  ]
  const navigate = useNavigate()

  const handleLogout = () => {
		onLogout()
		window.location.href = '/'
  }

  return (
    <aside className="h-full w-64 bg-slate-900 border-r border-white/10 flex flex-col px-4 py-6">

      <div className="flex items-center justify-between px-2 mb-8">
        <div className="relative flex items-center">
          <img onClick={() => navigate('/home')} src="/taskcast-logo.svg" alt="logo" className="absolute -left-3 top-1/2 -translate-y-1/2 w-[50px] h-[50px] opacity-60 brightness-0 invert cursor-pointer\" />
          <h1 onClick={() => navigate('/home')} className="text-white font-semibold text-xl ml-10">{APP_NAME}</h1>
        </div>
        <button
          onClick={onClose}
          className="md:hidden text-gray-400 hover:text-white transition-colors text-xl"
        >
          ✕
        </button>
      </div>

      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map((item) => (
          <button
            key={item.path}
            onClick={() => { if (item.path) { navigate(item.path) } else { window.dispatchEvent(new CustomEvent('open-chat')) } onClose?.() }}
            className="flex items-center gap-2 text-left text-gray-400 hover:text-white hover:bg-white/5 px-3 py-2.5 rounded-lg text-sm transition-colors"
          >
            {item.icon && <item.icon />}
            {item.label}
          </button>
        ))}
      </nav>

      <div className="flex flex-col gap-2">
        <button
          onClick={() => { window.dispatchEvent(new CustomEvent('open-chat')); onClose?.() }}
          className="w-full text-center bg-blue-600 text-white hover:bg-blue-500 px-5 py-2.5 rounded-full text-sm font-medium transition-colors"
        >
          Chat
        </button>
        <button
          onClick={handleLogout}
          className="w-full text-center border border-red-500/50 text-red-400 hover:bg-red-500/15 px-5 py-2.5 rounded-full text-sm font-medium transition-colors"
        >
          Logout
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
