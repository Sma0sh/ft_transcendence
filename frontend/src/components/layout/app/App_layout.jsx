import React, { useState } from 'react'
import Sidebar from '../sidebar/Sidebar'
import ChatWidget from '../chat/Chat_widget'

function AppLayout({ user, onLogout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-800 flex flex-col md:flex-row">

      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 md:relative md:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <Sidebar onLogout={onLogout} onClose={() => setSidebarOpen(false)} />
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col min-w-0">

        <header className="md:hidden flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-white/10">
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
          <h1 className="text-white font-semibold">OL'7</h1>
          <div className="w-5" />
        </header>

        <main className="flex-1 p-6 md:p-10">
          {children}
        </main>

      </div>

      <ChatWidget />
    </div>
  )
}

export default AppLayout