import React from 'react'
import { APP_NAME } from '../../../config'

function Footer() {
  return (
    <footer className="w-full border-t border-slate-700 py-6 px-8 bg-slate-200 shrink-0 relative">
      <div className="max-w-5xl mx-auto flex items-center justify-between text-sm text-slate-500">
        
        <p>© {new Date().getFullYear()} {APP_NAME}. All rights reserved.</p>

        <div className="flex gap-6">
          <a href="/" className="hover:text-gray-300 transition-colors">Home</a>
          <a href="/privacy_policy" className="hover:text-gray-300 transition-colors">Privacy Policy</a>
          <a href="/terms_of_service" className="hover:text-gray-300 transition-colors">Terms of Service</a>
        </div>

      </div>
    </footer>
  )
}

export default Footer