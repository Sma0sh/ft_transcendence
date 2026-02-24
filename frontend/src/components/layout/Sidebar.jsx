import React from 'react'
import * as fa6Icons from 'react-icons/fa6'
import { Link } from 'react-router-dom'

function Sidebar() {
  return (
	<>
	  <div className='Sidebar'>
		<Link to='#' className='Menu'>
			<fa6Icons.FaBars/>
		</Link>
	  </div>
	</>
  )
}

export default Sidebar
