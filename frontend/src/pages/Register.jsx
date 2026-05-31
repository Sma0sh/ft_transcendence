import { useState, useRef } from "react"; //useState add functional componentes, when state changes componetn re-renders
import { useNavigate } from 'react-router-dom'
import { setToken } from '../services/api.service'
import { APP_NAME } from '../config'
import { validateEmail, validatePassword, validatePasswordMatch, validateName, LIMITS } from '../utils/validation'
import FieldError, { inputErrorClass } from '../components/layout/form/FieldError'
import Button from "../components/layout/btn/Button"
import LinkButton from "../components/layout/btn/Button_Link"

function Register({ setIsAuthenticated, setUser }){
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
