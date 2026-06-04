import { useState, useEffect, useRef } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { APP_NAME } from './config'
import Login from './pages/Login'
import Home from './pages/Home'
import Terms_of_service from './pages/Terms_of_service'
import Privacy_policy from './pages/Privacy_policy'
import Profile from './pages/Profile'
import Register from './pages/Register'
import ForgotPassword from './pages/Forgot_Pass'
import PostRegister from './pages/Post_Register'
import EnterprisePage from './pages/Enterprise'
import WorkspacePage from './pages/Workspace'
import ProjectPage from './pages/Project'
import TaskPage from './pages/Task'
import UserPage from './pages/User'
import EditProfile from './pages/EditProfile'
import AllWorkspacesPage from './pages/WorkspacesAll'
import AllProjectsPage from './pages/ProjectsAll'
import AllTasksPage from './pages/TasksAll'
import TaskFilesPage from './pages/TaskFiles'
import WorkspaceFilesPage from './pages/WorkspaceFiles'
import { clearToken, clearCachedUser, getToken, refreshAccessToken, getSelfUserCached } from './services/api.service'
import { connectUserSocket } from './services/websocket.service'
import Footer from './components/layout/footer/Footer'
import ChatWidget from './components/layout/chat/Chat_widget'
import LinkButton from "./components/layout/btn/Button_Link"

const REFRESH_INTERVAL_MS = 4 * 60 * 1000;

function EnterpriseRedirect() {
  const navigate = useNavigate()

  useEffect(() => {
    const resolve = async () => {
      const stored = JSON.parse(localStorage.getItem('user') || 'null')
      const enterprises = stored?.contextLists?.enterprises || []
      const fromCache = enterprises.find(e => e.role === 'admin') || enterprises[0]
      if (fromCache?.id) {
        navigate(`/enterprise/${fromCache.id}`, { replace: true })
        return
      }
      try {
        const token = localStorage.getItem('authToken')
        const res = await fetch('/api/enterprise_members/', {
          headers: { Authorization: `Bearer ${token}` }
        })
        const members = await res.json()
        const member = Array.isArray(members) && (members.find(m => m.role === 'admin') || members[0])
        if (member?.enterprise?.id) {
          navigate(`/enterprise/${member.enterprise.id}`, { replace: true })
        } else {
          navigate('/home', { replace: true })
        }
      } catch {
        navigate('/home', { replace: true })
      }
    }
    resolve()
  }, [])

  return null
}

export function useAuthToken(isAuthenticated, onExpired) {
  const intervalRef = useRef(null)

  useEffect(() => {
    if (!isAuthenticated) {
      clearInterval(intervalRef.current)  // stop if logged out
      return
    }

    refreshAccessToken(onExpired)  // immediate refresh on login
    intervalRef.current = setInterval(
      () => refreshAccessToken(onExpired),
      REFRESH_INTERVAL_MS
    )
    return () => clearInterval(intervalRef.current)
  }, [isAuthenticated])  // ← restarts when auth state changes
}

function RequireAuth({ isAuthenticated, isAuthReady, isSetup, children }) {
  if (!isAuthReady) {
    return null
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!isSetup) {
    return <Navigate to="/post_register" replace />
  }

  return children
}

function App() {
	const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isSetup, setIsSetup] = useState(false)
	const [user, setUser] = useState(null)
  const [isAuthReady, setIsAuthReady] = useState(false)
  const [membershipVersion, setMembershipVersion] = useState(0)

  const handleExpired = () => {
    clearToken()
    clearCachedUser()
    localStorage.removeItem('user')
    setUser(null)
    setIsAuthenticated(false)
  }

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    const storedToken = getToken()
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser)
        setUser(parsedUser)
				setIsAuthenticated(true)
        console.log("Test", parsedUser)
        console.log("Test 2", parsedUser.contextLists.enterprises)
        console.log("Test 3", parsedUser.contextLists.enterprises.length)
        if (parsedUser.contextLists.enterprises.length !== 0)
          setIsSetup(true)
        else
          setIsSetup(false)
      } catch (error) {
        console.error('Error parsing stored user:', error)
        localStorage.removeItem('user')
      }
    } else if (storedToken) {
      setIsAuthenticated(true)
    }
    setIsAuthReady(true)
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return
    const socket = connectUserSocket({
      onMessage: async (message) => {
        if (message.type === 'membership.changed') {
          await getSelfUserCached(true)
          setMembershipVersion(v => v + 1)
        }
      },
    })
    return () => socket?.close()
  }, [isAuthenticated])

  // Validates auth on mount: refreshAccessToken() is called immediately,
  // and if the refresh token is expired/invalid, handleExpired() clears state.
  useAuthToken(isAuthenticated, handleExpired)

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
              isAuthReady && isAuthenticated
                ? <Navigate to="/post_register" replace />
                : <Login setIsAuthenticated={setIsAuthenticated} setUser={setUser} setIsSetup={setIsSetup}/>
            }/>
          <Route
            path="/register"
            element={
              isAuthenticated
                ? <Navigate to="/post_register" replace />
                : <Register setIsAuthenticated={setIsAuthenticated} setUser={setUser} setIsSetup={setIsSetup} />
            } />
          <Route
            path="/forgot_password"
            element={
              isAuthReady && isAuthenticated
                ? <Navigate to="/home" replace />
                : <ForgotPassword />
            }/>
          <Route
            path="/post_register"
            element={
              !isAuthenticated ? (
                <Navigate to="/login" replace />
              ) : isSetup ? (
                <Navigate to="/home" replace />
              ) : (
                <PostRegister setIsSetup={setIsSetup} setUser={setUser} />
              )
            }/>
          <Route
            path="/terms_of_service"
            element={
              <Terms_of_service user={user} onLogout={handleLogout} />
            } />
          <Route
            path="/privacy_policy"
            element={
              <Privacy_policy user={user} onLogout={handleLogout} />
            }/>
          <Route
            path="/"
            element={
              isAuthReady && isAuthenticated
                ? <Navigate to="/home" replace />
                : (
                  <div className="min-h-screen bg-slate-800 flex items-center justify-center">
                        <div className="text-center flex flex-col items-center gap-6 px-4">

                          <h1 className="text-5xl font-semibold text-white tracking-tight">
                            Welcome to {APP_NAME}
                          </h1>

                          <p className="text-gray-400 text-lg max-w-md">
                            A collaborative workspace and project management tool
                          </p>

                          <div className="flex gap-3 mt-2">
                            <LinkButton href="/login" className="min-w-28 text-center">Login</LinkButton>
                            <LinkButton href="/register" variant="outline" className="min-w-28 text-center">Register</LinkButton>
                          </div>

                      </div>
                    </div>
                )
            }
          />
          <Route
            path="/home"
            element={
              <RequireAuth isAuthenticated={isAuthenticated} isAuthReady={isAuthReady} isSetup={isSetup}>
                <Home user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireAuth isAuthenticated={isAuthenticated} isAuthReady={isAuthReady} isSetup={isSetup}>
                <Profile user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />
          <Route
            path="/edit-profile"
            element={
              <RequireAuth isAuthenticated={isAuthenticated} isAuthReady={isAuthReady} isSetup={isSetup}>
                <EditProfile user={user} setUser={setUser} onLogout={handleLogout}/>
              </RequireAuth>
            }
          />
          <Route
            path="/enterprise"
            element={
              <RequireAuth isAuthenticated={isAuthenticated} isAuthReady={isAuthReady} isSetup={isSetup}>
                <EnterpriseRedirect />
              </RequireAuth>
            }
          />
          <Route
            path="/enterprise/:enterpriseid"
            element={
              <RequireAuth isAuthenticated={isAuthenticated} isAuthReady={isAuthReady} isSetup={isSetup}>
                <EnterprisePage user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />
          <Route
            path="/workspaces"
            element={
              <RequireAuth isAuthenticated={isAuthenticated} isAuthReady={isAuthReady} isSetup={isSetup}>
                <AllWorkspacesPage user={user} onLogout={handleLogout} membershipVersion={membershipVersion} />
              </RequireAuth>
            }
          />
          <Route
            path="/workspaces/:workspaceid"
            element={
              <RequireAuth isAuthenticated={isAuthenticated} isAuthReady={isAuthReady} isSetup={isSetup}>
                <WorkspacePage user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />
          <Route
            path="/workspaces/:workspaceid/files"
            element={
              <RequireAuth isAuthenticated={isAuthenticated} isAuthReady={isAuthReady} isSetup={isSetup}>
                <WorkspaceFilesPage user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />
          <Route
            path="/projects"
            element={
              <RequireAuth isAuthenticated={isAuthenticated} isAuthReady={isAuthReady} isSetup={isSetup}>
                <AllProjectsPage user={user} onLogout={handleLogout} membershipVersion={membershipVersion} />
              </RequireAuth>
            }
          />
          <Route
            path="/projects/:projectid"
            element={
              <RequireAuth isAuthenticated={isAuthenticated} isAuthReady={isAuthReady} isSetup={isSetup}>
                <ProjectPage user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />
          <Route
            path="/tasks"
            element={
              <RequireAuth isAuthenticated={isAuthenticated} isAuthReady={isAuthReady} isSetup={isSetup}>
                <AllTasksPage user={user} onLogout={handleLogout} membershipVersion={membershipVersion} />
              </RequireAuth>
            }
          />
          <Route
            path="/tasks/:taskid"
            element={
              <RequireAuth isAuthenticated={isAuthenticated} isAuthReady={isAuthReady} isSetup={isSetup}>
                <TaskPage user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />
          <Route
            path="/tasks/:taskid/files"
            element={
              <RequireAuth isAuthenticated={isAuthenticated} isAuthReady={isAuthReady} isSetup={isSetup}>
                <TaskFilesPage user={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />
          <Route
            path="/users/:userid"
            element={
              <RequireAuth isAuthenticated={isAuthenticated} isAuthReady={isAuthReady} isSetup={isSetup}>
                <UserPage users={user} onLogout={handleLogout} />
              </RequireAuth>
            }
          />
        </Routes>
        <Footer />
        {isAuthenticated && <ChatWidget />}
      </Router>
    </>
  )
}

export default App
