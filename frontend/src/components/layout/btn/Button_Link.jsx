import React from 'react'

function LinkButton({ href, children, variant = "primary", className = "" }) {
  const styles = {
    primary: "bg-white text-black hover:bg-gray-100",
    outline: "border border-white/50 text-white hover:bg-white/10",
    inline: "text-gray-400 underline underline-offset-2 hover:text-white transition-colors",
  }

  return (
    <a
    href={href}
    className={`px-5 py-2.5 rounded-full font-medium text-sm transition-colors ${styles[variant]} ${className}`}
    >
      {children}
    </a>
  )
}

export default LinkButton