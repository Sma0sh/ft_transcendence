import { useState } from "react"; //useState add functional componentes, when state changes componetn re-renders
import { useNavigate } from 'react-router-dom'
import { APP_NAME } from '../config'
import { GoogleLogin } from '@react-oauth/google'
import { jwtDecode } from "jwt-decode"
import { setToken, saveCachedUser, getUserContextLists } from '../services/api.service'
import { validateEmail } from '../utils/validation'
import FieldError, { inputErrorClass } from '../components/layout/form/FieldError'
import Button from "../components/layout/btn/Button"
import LinkButton from "../components/layout/btn/Button_Link"

function Login({ setIsAuthenticated, setUser, setIsSetup}) {
  const navigate = useNavigate()
  const [requires2FA, setRequires2FA] = useState(false)
  const [verificationCode, setVerificationCode] = useState('')
  const [pendingEmail, setPendingEmail] = useState('')
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setErrors({})

    const validationErrors = {}
    const emailErr = validateEmail(formData.email)
    if (emailErr) validationErrors.email = [emailErr]
    if (!formData.password) validationErrors.password = ['Password is required']

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()
      if (response.ok) {
        if (data.requires_2fa) {
          setRequires2FA(true)
          setPendingEmail(data.email)
          return
        }
        if (data.token) {
          setToken(data.token, data.refresh)
        }
        if (data.user) {
          const sessionUser = {
            ...data.user,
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
        setErrors({ general: [data.error || 'Login failed'] })
      }
    } catch (err) {
      setErrors({ general: ['Network error - is backend running?'] })
    } finally {
      setLoading(false)
    }
  }

const handleVerify2FA = async (e) => {
  e.preventDefault()
  setLoading(true)
  setErrors({})
  try {
    const response = await fetch('/api/verify-login-code/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: pendingEmail,
        code: verificationCode
      })
    })
    const data = await response.json()
    if (response.ok) {
        if (data.token) {
          setToken(data.token, data.refresh)
        }
        if (data.user) {
          const sessionUser = {
            ...data.user,
            isSetup: data.is_seted
          }
          localStorage.setItem('user', JSON.stringify(sessionUser))
          saveCachedUser(sessionUser)
          setUser(sessionUser)
        }
        setIsAuthenticated(true)
        setIsSetup(data.is_seted)
        if (data.is_seted)
          navigate('/home')
        else
          navigate('/post_register')
    } else {
      setErrors({ general: [data.error || 'Verification failed'] })
    }
  } catch (err) {
    setErrors({ general: ['Network error'] })
  } finally {
    setLoading(false)
  }
}

  const handleGoogleLogin = async (credentialResponse) => {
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
        setErrors({ general: [data.error || 'Google login failed'] })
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
      setErrors({ general: ["Google login failed"] })
    }
  }

  return (
    <div className="min-h-screen bg-slate-800 flex items-center justify-center px-4">
      <div className="w-full max-w-sm flex flex-col gap-6">

        <h1 className="text-2xl font-semibold text-white text-center">
          Login to {APP_NAME}
        </h1>

        {errors.general && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
            {errors.general.join('. ')}
          </div>
        )}
        {
          !requires2FA ? (

        
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          <div>
          <input
            type="text"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
            className={`w-full bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errors, 'email')}`}
          />
          <FieldError errors={errors} field="email" />
          </div>

          <div>
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
            className={`w-full bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errors, 'password')}`}
          />
          <FieldError errors={errors} field="password" />
          </div>

          <p className="text-right">
            <LinkButton href="/forgot_password" variant="inline">Forgot Password?</LinkButton>
          </p>

          <GoogleLogin
            onSuccess={handleGoogleLogin}
            onError={() => console.log("Login failed")}
          />

          <button type="submit" disabled={loading} className="bg-white text-black py-2 rounded-lg">
          {loading ? "Logging..." : "Login"}
          </button>

          <p className="text-center text-sm text-gray-400">
            Don't have an account?{' '}
            <LinkButton href="/register" variant="inline">Create new account</LinkButton>
          </p>

        </form>
        ) : (

        <form onSubmit={handleVerify2FA} className="flex flex-col gap-4">
          <p className="text-white text-sm text-center">
            Enter the verification code sent to your email
          </p>
          <input
            type="text"
            placeholder="123456"
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value)}
            maxLength={6}
            className="bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm text-center tracking-widest font-mono focus:outline-none focus:border-white/30 transition-colors"
          />
          <Button type="submit">
            {loading ? 'Verifying...' : 'Verify Code'}
          </Button>
        </form>
          )
        }
      </div>
    </div>
  )
}
export default Login