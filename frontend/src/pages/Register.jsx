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

function hasOneChar(str, char) {
  return str.split(char).length - 1 === 1;
}

function isEmailValid(email) {
  if (!hasOneChar(email, '@') || !hasOneChar(email, '.')) // checks for atleast 1 @ and 1 .
    return false;

  for (let char of email)
    if (char === ' ' || char === '\t' || char === '\n') // check for whitespaces
        return false;

  const values = email.split('@');

  if (values[0].length === 0 || values[1].length === 0) // check if any values before and after @ is empty
    return false;
  
  const domain = values[1].split('.');

  if (domain[0].length === 0 || domain[1].length === 0) // check if any values (after @ exe: ****@value1.value2) before and after . is empty
    return false;

  return true;
}

function isPasswordValid(password, password_confirm) {
  console.log(password);
  console.log(password_confirm);
  if (password !== password_confirm) //check to see if passwords match
    return false;

  for (let char of password)
    if (char === ' ' || char === '\t' || char === '\n') // check for whitespaces
        return false;
  
  if (password.length < 8) //password dosen't have atleast 8 chars
    return false;

  const specialChars = "!@#$%^&*()-_+=<>?/.,;:'\"[]{}|\\`~";

  if (![...password].some(c => c >= 'A' && c <= 'Z')) //atleast 1 upper
    return false;

  if (![...password].some(c => c >= 'a' && c <= 'z')) //atleast 1 lower
    return false;

  if (![...password].some(c => c >= '0' && c <= '9')) //atleast 1 num
    return false;

  if (![...password].some(c => specialChars.includes(c))) //atleast 1 special char
    return false;

  return true;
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
    });
  }


  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (!isEmailValid(formData.email)) {
    	setError('Email is invalid')
			setLoading(false)
			return ;
    }
		if (!isPasswordValid(formData.password, formData.password_confirm)) {
		 	setError('Passwords are invalid or do not match')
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
            <span class="label-text">
            I confirm that I have read, consent and agree to OL'7’s 
            <a href="#"> Terms&Conditions</a> and <a href="#">Privacy Policy</a>.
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
