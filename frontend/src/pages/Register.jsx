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
		setErrors('')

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
					navigate('/Post_Register')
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
		<div className="login-container">
			<label>Register to OL'7</label>
			<form onSubmit={handleSubmit}>

				{errors.general && (
				<div className="error-container">
					<ul className="error-text">
					{errors.general.map((err, i) => (
						<li key={i}>{err}</li>
					))}
					</ul>
				</div>
				)}

				<div>
					<input
						type="email"
						name="email"
						placeholder='email'
						value={formData.email}
						onChange={handleChange}
						required />
				</div>

				{errors.email && (
				<div className="error-container">
					<ul className="error-text">
					{errors.email.map((err, i) => (
						<li key={i}>{err}</li>
					))}
					</ul>
				</div>
				)}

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

				{errors.password && (
				<div className="error-container">
					<ul className="error-text">
					{errors.password.map((err, i) => (
						<li key={i}>{err}</li>
					))}
					</ul>
				</div>
				)}
				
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
