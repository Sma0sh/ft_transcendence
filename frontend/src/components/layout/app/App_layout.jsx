import React, { useState } from 'react'
import Sidebar from '../sidebar/Sidebar'
import { APP_NAME } from '../../../config'
import { useNavigate } from 'react-router-dom'

function AppLayout({ user, onLogout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-slate-800 flex flex-col md:flex-row">

      {user && (
        <div className={`
          fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 md:relative md:translate-x-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <Sidebar user={user} onLogout={onLogout} onClose={() => setSidebarOpen(false)} />
        </div>
      )}

      {user && sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col min-w-0">

        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-white/10">
          {user ? (
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <div className="flex flex-col gap-1.5">
                <span className="w-5 h-0.5 bg-current block" />
                <span className="w-5 h-0.5 bg-current block" />
                <span className="w-5 h-0.5 bg-current block" />
              </div>
            </button>
          ) : (
            <div className="w-5" />
          )}
          <div className="flex items-center gap-2">
            <img onClick={() => navigate('/home')} src="/taskcast-logo.svg" alt="logo" className="w-5 h-5 brightness-0 invert" />
            <h1 className="text-white font-semibold">{APP_NAME}</h1>
          </div>
          <div className="w-5" />
        </header>

        <main className="flex-1 p-6 md:p-10">
          {children}
        </main>

      </div>

    </div>
  )
}

export default AppLayout