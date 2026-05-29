import React from 'react'
import { useNavigate } from 'react-router-dom'
import { APP_NAME } from '../../../config'

const navItems = [
  { label: 'Enterprise', path: '/enterprise' },
  { label: 'Workspaces', path: '/workspaces' },
  { label: 'Projects',   path: '/projects' },
  { label: 'Tasks',      path: '/tasks' },
  { label: 'Profile',    path: '/profile' },
  { label: 'Chat',       path: null },
]

function Sidebar({ onLogout, onClose}) {
  const navigate = useNavigate()

  const handleLogout = () => {
		onLogout()
		window.location.href = '/'
  }

  return (
    <aside className="h-full w-64 bg-slate-900 border-r border-white/10 flex flex-col px-4 py-6">

      <div className="flex items-center justify-between px-2 mb-8">
        <div className="flex items-center gap-2">
          <img src="/taskcast-logo.svg" alt="logo" className="w-6 h-6 brightness-0 invert" />
          <h1 className="text-white font-semibold text-xl">{APP_NAME}</h1>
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
            className="text-left text-gray-400 hover:text-white hover:bg-white/5 px-3 py-2.5 rounded-lg text-sm transition-colors"
          >
            {item.label}
          </button>
        ))}
      </nav>

      <button
        onClick={handleLogout}
        className="text-left text-red-400 hover:text-red-300 hover:bg-red-500/10 px-3 py-2.5 rounded-lg text-sm transition-colors"
      >
        Logout
      </button>
    </aside>
  )
}

export default Sidebar
