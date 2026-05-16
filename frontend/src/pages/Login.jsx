import { useState } from "react"; //useState add functional componentes, when state changes componetn re-renders
import { useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from "jwt-decode"
import { setToken, saveCachedUser, getUserContextLists } from '../services/api.service'
import '../index.css'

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
    <div className="login-container">
      <label>Login to OL'7</label>
      <form onSubmit={handleSubmit}>
        {error && <div className="error">{error}</div>}
        <div>
          <input
            type="text"
            name="email"
            placeholder='email'
            value={formData.email}
            onChange={handleChange}
            required />
        </div>
        <div>
          <input
            type="password"
            name="password"
            placeholder='password'
            value={formData.password}
            onChange={handleChange}
            required />
        </div>

        <GoogleLogin
          onSuccess={handleGoogleLogin}
          onError={() => console.log("Login failed")}
        />
        
        <div className="forgot-pass">
						<span>
						  <a href="/forgot_password">Forgot Password?</a>
						</span>
				</div>

        <button type="submit" disabled={loading}>
          {loading ? 'Signing In...' : 'Sign In'}
        </button>
      </form>
    </div>
  )
}
export default Login