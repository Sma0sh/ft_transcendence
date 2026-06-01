import { useState, useRef } from "react"; //useState add functional componentes, when state changes componetn re-renders
import { useNavigate } from 'react-router-dom'
import { useGoogleLogin } from '@react-oauth/google'
import { setToken, googleLoginService } from '../services/api.service'
import { APP_NAME } from '../config'
import { validateEmail, validatePassword, validatePasswordMatch, validateName, LIMITS } from '../utils/validation'
import FieldError, { inputErrorClass } from '../components/layout/form/FieldError'
import Button from "../components/layout/btn/Button"
import LinkButton from "../components/layout/btn/Button_Link"

function Register({ setIsAuthenticated, setUser, setIsSetup }){
	const navigate = useNavigate()
	const [formData, setFormData] = useState({
		first_name: '',
		last_name: '',
		email: '',
		password: '',
		password_confirm: '',
		agreeTerms: false,
		knowPrivacy: false
	})
	const [loading, setLoading] = useState(false)
	const [errors, setErrors] = useState({});

	const handleChange = (e) => {
		const { name, type, value, checked } = e.target;
		setFormData({
			...formData,
			[name]: type === 'checkbox' ? checked : value
		})
	}


	const handleSubmit = async (e) => {
		e.preventDefault()
		setLoading(true)
		setErrors({})

		const validationErrors = {}
		const emailErr = validateEmail(formData.email)
		if (emailErr) validationErrors.email = [emailErr]
		const nameErr = validateName(formData.first_name, 'First name', LIMITS.FIRST_NAME_MAX)
		if (nameErr) validationErrors.first_name = [nameErr]
		const lastErr = validateName(formData.last_name, 'Last name', LIMITS.LAST_NAME_MAX)
		if (lastErr) validationErrors.last_name = [lastErr]
		const pwErrors = validatePassword(formData.password)
		if (pwErrors) validationErrors.password = pwErrors
		const matchErr = validatePasswordMatch(formData.password, formData.password_confirm)
		if (matchErr) (validationErrors.password = validationErrors.password || []).push(matchErr)
		if (!formData.agreeTerms) validationErrors.agreeTerms = ['You must agree to the Terms & Privacy Policy']

		if (Object.keys(validationErrors).length > 0) {
			setErrors(validationErrors)
			setLoading(false)
			return
		}

		try {
			const response = await fetch('/api/register/', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(formData)
			})

			const data = await response.json()

			if (response.ok) {
					console.log('Register successful:', data)
					// Save token from response
					if (data.token) {
						setToken(data.token, data.refresh)
					}
					// Save user data
					localStorage.setItem('user', JSON.stringify(data.user))
					//Update auth state and navigate
					setUser(data.user)
					setIsAuthenticated(true)
					navigate('/post_register')
			} else {
				setErrors(data)
			}
		} catch (err) {
			setErrors({ general: ["Network error - is backend running?"] });
		} finally {
			setLoading(false)
		}
	}

	const handleGoogleLogin = async (tokenResponse) => {
		try {
			const data = await googleLoginService(tokenResponse.access_token)
			setUser(data.user)
			setIsAuthenticated(true)
			setIsSetup?.(data.is_seted)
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
				Register to {APP_NAME}
			</h1>

			<form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">

				{errors.general && (
				<div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
					<ul>
					{errors.general.map((err, i) => (
						<li key={i}>{err}</li>
					))}
					</ul>
				</div>
				)}

				<input
					type="email"
					name="email"
					placeholder='email'
					value={formData.email}
					onChange={handleChange}
					className={`bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errors, 'email')}`}
					/>
				<FieldError errors={errors} field="email" />

					<div className="grid grid-cols-2 gap-4">
					<div>
					<input
						type="text"
						name="first_name"
						placeholder='first name'
						value={formData.first_name}
						onChange={handleChange}
						className={`w-full bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errors, 'first_name')}`}
						/>
					<FieldError errors={errors} field="first_name" />
					</div>
					<div>
					<input
						type="text"
						name="last_name"
						placeholder='last name'
						value={formData.last_name}
						onChange={handleChange}
						className={`w-full bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errors, 'last_name')}`}
						/>
					<FieldError errors={errors} field="last_name" />
					</div>
				</div>
				<div className="grid grid-cols-2 gap-4">
					<input
						type="password"
						name="password"
						placeholder='password'
						value={formData.password}
						onChange={handleChange}
						className={`bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errors, 'password')}`}
						/>
					<input
						type="password"
						name="password_confirm"
						placeholder='confirm password'
						value={formData.password_confirm}
						onChange={handleChange}
						className={`bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errors, 'password')}`}
						/>
				</div>
				<FieldError errors={errors} field="password" />
				
				<div>
					<label className="text-gray-400 text-base text-justify max-w-md">
						<input
							type="checkbox" 
							name="agreeTerms"
							value={formData.agreeTerms}
							onChange={handleChange}
							className="accent-sky-500 hover:accent-sky-600"
						/>
						<span>
							&nbsp;I acknowledge that I have read, consent and agree to {APP_NAME}’s&nbsp;
							<a href="/terms_of_service" target="_blank" className="underline underline-offset-1">Terms&Conditions</a> and&nbsp;
							<a href="/privacy_policy" target="_blank" className="underline underline-offset-1">Privacy Policy</a>.
						</span>
					</label>
						<FieldError errors={errors} field="agreeTerms" />
					</div>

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

				<Button disabled={loading} type="submit" variant="submit">
					{loading ? 'Registering...' : 'Register'}
				</Button>

				<p className="text-center text-sm text-gray-400">
					Already have an account?{' '}
					<LinkButton href="/login" variant="inline">Login</LinkButton>
				</p>

			</form>
			</div>
		</div>
	)
}
export default Register
