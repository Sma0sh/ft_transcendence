import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Home from './pages/Home'
import Terms_of_service from './pages/Terms_of_service'
import Privacy_policy from './pages/Privacy_policy'
import Register from './pages/Register'
import './App.css'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)

  // Check if user is already logged in
  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
        setIsAuthenticated(true)
      } catch (error) {
        console.error('Error parsing stored user:', error)
        localStorage.removeItem('user')
      }
    }
  }, [])

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('user')
    setUser(null)
    setIsAuthenticated(false)
  }

  if (!isAuthenticated) {
    return (
      <>
      <head>
        <title>OL'7</title>
      </head>
      <Router>
        <Routes>
          <Route path="/login" element={<Login setIsAuthenticated={setIsAuthenticated} setUser={setUser} />} />
          <Route path="/terms_of_service" element={<Terms_of_service />} />
          <Route path="/privacy_policy" element={<Privacy_policy />} />
          <Route path="/register" element={<Register setIsAuthenticated={setIsAuthenticated} setUser={setUser} />} />
          <Route 
            path="/" 
            element={
              <div className="welcome-container">
                <h1>Welcome to OL'7</h1>
                <p>A collaborative workspace and project management tool</p>

                <a href="/login"><button>Go to Login</button></a><br />
                <a href="/terms_of_service"><button>Terms of Service</button></a><br />
                <a href="/privacy_policy"><button>Privacy Policy</button></a><br />

                <a href="/login"><button>Go to Login</button></a>
                <br></br>
                <br></br>
                <a href="/register"><button>Register</button></a>
              </div>
            } 
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router></>
    )
  }

  return (
    <Router>
      <Routes>
        <Route path="/home" element={<Home user={user} onLogout={handleLogout} />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </Router>
  )
}

export default App
