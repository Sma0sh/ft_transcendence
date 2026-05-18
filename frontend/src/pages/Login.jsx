import { useState } from "react"; //useState add functional componentes, when state changes componetn re-renders
import { useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from "jwt-decode"
import { setToken, saveCachedUser, getUserContextLists } from '../services/api.service'

async function getIP() {
  fetch('https://api.ipify.org/')
    .then((res) => res.text())
    .then((ip) => console.log(ip))
    .catch((err) => console.log(err))
}

getIP();

function Login({ setIsAuthenticated, setUser, setIsSetup}) {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()
      console.log(data.token)

      if (response.ok) {
        console.log('Login successful:', data)
        // Save token from response
        if (data.token) {
          setToken(data.token, data.refresh)
        }

        if (data.user) {
          const contextLists = await getUserContextLists(data.user.id)
          const sessionUser = {
            ...data.user,
            contextLists,
            isSetup: true
          }
          localStorage.setItem('user', JSON.stringify(sessionUser))
          saveCachedUser(sessionUser)
          setUser(sessionUser)
        }
        setIsAuthenticated(true)
        setIsSetup(true)
        navigate('/home')
      } else {
        setError(data.error || 'Login failed')
      }
    } catch (err) {
      setError('Network error - is backend running?')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async (credentialResponse) => {
    console.log(credentialResponse)
    try {
      const response = await fetch('/api/google-login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: credentialResponse.credential
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Google login failed')
        return
      }

      // backend already handled "create or login"
      if (data.token) {
        setToken(data.token, data.refresh)
      }

      localStorage.setItem('user', JSON.stringify(data.user))
      if (data.user) {
        const contextLists = await getUserContextLists(data.user.id)
        const sessionUser = {
          ...data.user,
          contextLists,
          isSetup: data.is_seted
        }
        localStorage.setItem('user', JSON.stringify(sessionUser))
        saveCachedUser(sessionUser)
        setUser(data.user)
      }
      setIsAuthenticated(true)
      setIsSetup(data.is_seted)
       if (data.is_seted === true)
        navigate('/home')
      else
        navigate('/post_register')

    } catch (err) {
      setError("Google login failed")
    }
  }

  return (
    <div className="min-h-screen bg-slate-800 flex items-center justify-center px-4">
      <div className="w-full max-w-sm flex flex-col gap-6">

        <h1 className="text-2xl font-semibold text-white text-center">
          Login to OL'7
        </h1>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          <input
            type="text"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
            className="bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors"
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
            className="bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors"
          />

          <a href="/forgot_password" className="text-gray-500 text-xs hover:text-gray-300 transition-colors text-right">
            Forgot Password?
          </a>

          <GoogleLogin
            onSuccess={handleGoogleLogin}
            onError={() => console.log("Login failed")}
          />

          <button
            type="submit"
            disabled={loading}
            className="bg-white text-black font-medium py-2.5 rounded-lg text-sm hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>

        </form>
      </div>
    </div>
  )
}
export default Login