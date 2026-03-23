import { useState } from "react"; //useState add functional componentes, when state changes componetn re-renders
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
		password_confirm: ''
	})
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState('')

const handleChange = (e) => {
	setFormData({
		...formData,
		[e.target.name]: e.target.value
	})}


  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

		if (formData.password !== formData.password_confirm) {
			setError('Passwords do not match')
			setLoading(false)
			return ;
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
            type="text"
            name="email"
            placeholder='email'
            value={formData.email}
            onChange={handleChange}
            required />
        </div>
				<div>
          <input
            type="text"
            name="first_name"
            placeholder='first Name'
            value={formData.first_name}
            onChange={handleChange}
            required />
          <input
            type="text"
            name="last_name"
            placeholder='last Name'
            value={formData.last_name}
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
					<input
            type="password"
            name="password_confirm"
            placeholder='confirm password'
            value={formData.password_confirm}
            onChange={handleChange}
            required />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? 'Registering...' : 'Register'}
        </button>
      </form>
    </div>
  )
}
export default Register
