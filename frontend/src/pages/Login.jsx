import { useState } from "react"; //useState add functional componentes, when state changes componetn re-renders
import { useNavigate } from 'react-router-dom'
import { APP_NAME } from '../config'
import { useGoogleLogin } from '@react-oauth/google'
import { setToken, saveCachedUser, getUserContextLists, googleLoginService } from '../services/api.service'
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
          const contextLists = await getUserContextLists(data.user.id)
          const sessionUser = {
            ...data.user,
            contextLists,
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

  const handleGoogleLogin = async (tokenResponse) => {
    try {
      const data = await googleLoginService(tokenResponse.access_token)
      setUser(data.user)
      setIsAuthenticated(true)
      setIsSetup(data.is_seted)
      navigate(data.is_seted ? '/home' : '/post_register')
    } catch (err) {
      setErrors({ general: [err.message || 'Google login failed'] })
    }
  }

  const googleLogin = useGoogleLogin({
    onSuccess: handleGoogleLogin,
    onError: () => setErrors({ general: ['Google login failed'] }),
    scope: 'openid email profile'
  })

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

          <button
            type="button"
            onClick={() => googleLogin()}
            className="w-full flex items-center justify-center gap-3 px-5 py-2.5 rounded-full border border-white/20 bg-white/5 text-white text-sm font-medium hover:bg-white/10 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <Button type="submit" disabled={loading} variant="submit" className="w-full">
            {loading ? "Logging..." : "Login"}
          </Button>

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
          <Button type="submit" className="w-full">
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