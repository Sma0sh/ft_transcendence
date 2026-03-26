import { useState, useRef } from "react"; //useState add functional componentes, when state changes componetn re-renders
import { useNavigate } from 'react-router-dom'
import { setToken } from '../services/api.service'
import '../index.css'

async function getIP() {
	fetch('https://api.ipify.org/')
	.then((res) => res.text())
	.then((ip) => console.log(ip))
	.catch((err) => console.log(err))
}

getIP();

function isPasswordValid(password, password_confirm) {
	console.log(password);
	console.log(password_confirm);
	if (password !== password_confirm)
		return "Passwords do not match";

	for (let char of password)
		if (char === ' ' || char === '\t' || char === '\n')
				return "Password cannot contain whitespace";
		
	if (password.length < 8)
		return "Password must be at least 8 characters";

	const specialChars = "!@#$%^&*()-_+=<>?/.,;:'\"[]{}|\\`~";

	if (![...password].some(c => c >= 'A' && c <= 'Z'))
		return "Password must include at least one uppercase letter";

	if (![...password].some(c => c >= 'a' && c <= 'z'))
		return "Password must include at least one lowercase letter";

	if (![...password].some(c => c >= '0' && c <= '9'))
		return "Password must include at least one number";

	if (![...password].some(c => specialChars.includes(c)))
		return "Password must include at least one special character";

	return null;
}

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
	const [error, setError] = useState('')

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
		setError('')

		const errorMsgPassword = isPasswordValid(formData.password, formData.password_confirm);
		if (errorMsgPassword) {
			setError(errorMsgPassword)
		 	setLoading(false)
			return 
		}

		try {
			const response = await fetch('http://localhost:8000/api/register/', {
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
						setToken(data.token)
					}
					// Save user data
					localStorage.setItem('user', JSON.stringify(data.user))
					// Update auth state and navigate
					setUser(data.user)
					setIsAuthenticated(true)
					navigate('/home')
			} else {
				setError(data.error || 'Register failed')
			}
		} catch (err) {
			setError('Network error - is backend running?')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className="login-container">
			<label>Register to OL'7</label>
			<form onSubmit={handleSubmit}>
				{error && <div className="error-message">{error}</div>}
				<div>
					<input
						type="email"
						name="email"
						placeholder='email'
						value={formData.email}
						onChange={handleChange}
						required />
				</div>
				<div>
					<input className="dual_input"
						type="text"
						name="first_name"
						placeholder='first name'
						value={formData.first_name}
						onChange={handleChange}
						required />
					<input
						type="text"
						name="last_name"
						placeholder='last name'
						value={formData.last_name}
						onChange={handleChange}
						required />
				</div>
				<div>
					<input className="dual_input"
						type="password"
						name="password"
						placeholder='password'
						value={formData.password}
						onChange={handleChange}
						required />
					<input
						type="password"
						name="password_confirm"
						placeholder='confirm password'
						value={formData.password_confirm}
						onChange={handleChange}
						required />
				</div>
				<div>
					<label className="custom-checkbox-label">
						<input
						type="checkbox" 
						name="agreeTerms"
						value={formData.agreeTerms}
						onChange={handleChange}
						required />
						<span className="label-text">
						I confirm that I have read, consent and agree to OL'7’s 
						<a href="/terms_of_service" target="_blank"> Terms&Conditions</a> and <a href="/privacy_policy" target="_blank">Privacy Policy</a>.
						</span>
					</label>
				</div>
				<button type="submit" disabled={loading}>
					{loading ? 'Registering...' : 'Register'}
				</button>
			</form>
		</div>
	)
}
export default Register
