import { useState } from 'react'
import Login from './components/Login'
import './App.css'

function LoginButton() {
    function handleClick() {
    // Navigate to login page
    window.location.href = '/login'
  }
  return (<button onClick={handleClick}>login</button>);
}

function App() {
  const [count, setCount] = useState(0)
  const path = window.location.pathname

  if (path === '/login') {
    return <Login />
  }

  return (
    <>
      <div>
        <h1>Welcome to Ol'7 </h1>
        <p>login here: <LoginButton /></p>

      </div>
    </>
  )
}

export default App
