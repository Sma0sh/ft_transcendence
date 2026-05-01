import React from 'react'
import './Popup.css'

export function Popup(props) {
  return (props.trigger) ? (
    <div className='overlay'>
      <div className='popup'>
        <button className="close-btn" onClick={() => props.setTrigger(false)}>X</button>
        { props.children }
      </div>
    </div>
  ) : "" ;
}
