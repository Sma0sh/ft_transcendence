import React from 'react'

function Button({children, type = "button", variant = "primary", action, disabled}) {
  const styles = {
    primary: "bg-white text-black hover:bg-gray-100",
    outline: "border border-white/30 text-white hover:bg-white/10",
    submit: "bg-white text-black hover:bg-gray-100  disabled:opacity-50 disabled:cursor-not-allowed",
  }

  return (
    <button
    type={type}
    onClick={action}
    disabled={disabled}
    className={`px-5 py-2.5 rounded-lg font-medium text-sm transition-colors ${styles[variant]}`}
    > 
        {children}
    </button>
  )
}

export default Button