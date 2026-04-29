import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Home from './pages/Home'
import Terms_of_service from './pages/Terms_of_service'
import Privacy_policy from './pages/Privacy_policy'
import Profile from './pages/Profile'
import Register from './pages/Register'
import ForgotPassword from './pages/Forgot_Pass'
import PostRegister from './pages/Post_Register'
import Footer from './components/layout/Footer';
import EnterprisePage from './pages/Enterprise'
import WorkspacePage from './pages/Workspace'
import ProjectPage from './pages/Project'
import TaskPage from './pages/Task'
import UserPage from './pages/User'
import './App.css'
import {clearToken, clearCachedUser} from './services/api.service'

function RequireAuth({ isAuthenticated, children }) {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  return children
}

function App() {
	const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isSetup, setIsSetup] = useState(false)
	const [user, setUser] = useState(null)

	// Check if user is already logged in
	useEffect(() => {
		const storedUser = localStorage.getItem('user')
    console.log(storedUser)
		if (storedUser) {
			try {
        const parsedUser = JSON.parse(storedUser)
				setUser(parsedUser)
				setIsAuthenticated(true)
        setIsSetup(parsedUser?.isSetup)
			} catch (error) {
				console.error('Error parsing stored user:', error)
				localStorage.removeItem('user')
			}
		}
	}, [])
  console.log('Auth:', isAuthenticated, 'Setup:', isSetup)

  // Handle logout
  const handleLogout = () => {
    clearToken()
    clearCachedUser()
    localStorage.removeItem('user')
    setUser(null)
    setIsAuthenticated(false)
    setIsSetup(false)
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
                : <Login setIsAuthenticated={setIsAuthenticated} setUser={setUser} setIsSetup={setIsSetup}/>
            }/>
          <Route
            path="/register"
            element={
              isAuthenticated
                ? <Navigate to="/post_register" replace />
                : <Register setIsAuthenticated={setIsAuthenticated} setUser={setUser} />
            }/>
          <Route
            path="/forgot_password"
            element={
              isAuthenticated
                ? <Navigate to="/home" replace />
                : <ForgotPassword />
            }/>
          <Route
            path="/post_register"
            element={
              isAuthenticated && isSetup
                ? <Navigate to="/home" replace />
                : <PostRegister setIsSetup={setIsSetup} />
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
            path="/enterprise/:enterpriseid"
            element={
              <RequireAuth isAuthenticated={isAuthenticated}>
                <EnterprisePage user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />
          {/* { <Route
            path="/:enterpriseid/workspaces"
            element={
              <RequireAuth isAuthenticated={isAuthenticated}>
                <WorkspacesAll user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          /> */}
          <Route
            path="/workspaces/:workspaceid"
            element={
              <RequireAuth isAuthenticated={isAuthenticated}>
                <WorkspacePage user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />
          {/* <Route
            path="/:enterpriseid/projects"
            element={
              <RequireAuth isAuthenticated={isAuthenticated}>
                <ProjectsAll user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />*/}
          <Route
            path="/projects/:projectid"
            element={
              <RequireAuth isAuthenticated={isAuthenticated}>
                <ProjectPage user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />
          {/* <Route
            path="/:enterpriseid/tasks"
            element={
              <RequireAuth isAuthenticated={isAuthenticated}>
                <TasksAll user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          /> */}
          <Route
            path="/tasks/:taskid"
            element={
              <RequireAuth isAuthenticated={isAuthenticated}>
                <TaskPage user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />
          <Route
            path="/users/:userid"
            element={
              <RequireAuth isAuthenticated={isAuthenticated}>
                <UserPage user={user} onLogout={handleLogout} />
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
