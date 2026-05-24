import React from 'react'
import Button from '../btn/Button'

export function Popup(props) {
  if (!props.trigger) return null

  return (
    <div 
    className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"  
    onClick={() => props.setTrigger(false)}
    >
      <div
      className="bg-[#0f1623] border border-white/10 rounded-xl p-6 w-full max-w-md mx-4 relative"
      onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-white text-lg font-medium mb-5">{props.title}</h3>
          <Button variant="close" type="button" action={() => props.setTrigger(false)}>X</Button>
        </div>
        {props.children}
      </div>
    </div>
  )
}
