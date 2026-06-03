import React from 'react'

function Button({children, type = "button", variant = "primary", action, disabled, className = "", form}) {
  const styles = {
    primary: "bg-white text-black hover:bg-gray-100",
    outline: "border border-white/50 text-white hover:bg-white/10",
    submit: "bg-white text-black hover:bg-gray-100  disabled:opacity-50 disabled:cursor-not-allowed",
    inline: "text-gray-400 underline underline-offset-2 hover:text-white transition-colors",
    close: "absolute top-4 right-4 text-gray-500 hover:text-white transition-colors",
  }

  return (
    <button
    type={type}
    onClick={action}
    disabled={disabled}
    form={form}
    className={`px-5 py-2.5 rounded-full font-medium text-sm transition-colors ${styles[variant]} ${className}`}
    > 
        {children}
    </button>
  )
}

export default Button