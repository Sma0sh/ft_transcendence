import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Home from './pages/Home'
import Terms_of_service from './pages/Terms_of_service'
import Privacy_policy from './pages/Privacy_policy'
import Profile from './pages/Profile'
import Register from './pages/Register'
import ForgotPassword from './pages/Forgot_Pass'
import Tasks from './pages/Tasks'
import Footer from './components/layout/Footer';
import './App.css'

function RequireAuth({ isAuthenticated, children }) {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  return children
}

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

	return (
    <>
      <Router>
        <Routes>
          <Route
            path="/login"
            element={
              isAuthenticated
                ? <Navigate to="/home" replace />
                : <Login setIsAuthenticated={setIsAuthenticated} setUser={setUser} />
            }/>
          <Route
            path="/register"
            element={
              isAuthenticated
                ? <Navigate to="/home" replace />
                : <Register setIsAuthenticated={setIsAuthenticated} setUser={setUser} />
            }/>
          <Route
            path="/forgot_password"
            element={
              isAuthenticated
                ? <Navigate to="/home" replace />
                : <ForgotPassword setIsAuthenticated={setIsAuthenticated} setUser={setUser} />
            }/>
          <Route
            path="/terms_of_service"
            element={
              <Terms_of_service />
            }/>
          <Route
            path="/privacy_policy"
            element={
              <Privacy_policy />
            }/>
          <Route
            path="/"
            element={
              isAuthenticated
                ? <Navigate to="/home" replace />
                : (
                  <div className="welcome-container">
                    <h1>Welcome to OL'7</h1>
                    <p>A collaborative workspace and project management tool</p>
                    <a href="/login"><button>Go to Login</button></a>
                    <a href="/register"><button>Register</button></a>
                  </div>
                )
            }
          />
          <Route
            path="/home"
            element={
              <RequireAuth isAuthenticated={isAuthenticated}>
                <Home user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireAuth isAuthenticated={isAuthenticated}>
                <Profile user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />
          <Route
            path="/tasks"
            element={
              <RequireAuth isAuthenticated={isAuthenticated}>
                <Tasks user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />
          {/* <Route path="*" element={<Navigate to={isAuthenticated ? '/home' : '/login'} replace />} /> */}
        </Routes>
      </Router>
    </>
  )
}

export default App
