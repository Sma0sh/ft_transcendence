import { useState } from "react"; //useState add functional componentes, when state changes componetn re-renders
import { useNavigate } from 'react-router-dom'
import { setToken } from '../services/api.service'
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from "jwt-decode"
import '../index.css'

async function getIP() {
  fetch('https://api.ipify.org/')
  .then((res) => res.text())
  .then((ip) => console.log(ip))
  .catch((err) => console.log(err))
}

function onSignIn(googleUser) {
  var profile = googleUser.getBasicProfile();
  //console.log('ID: ' + profile.getId()); // Do not send to your backend! Use an ID token instead.
  console.log(profile.getName());
  console.log('Image URL: ' + profile.getImageUrl());
  console.log('Email: ' + profile.getEmail()); // This is null if the 'email' scope is not present.
}

const loginWith42 = () => {
  const CLIENT_ID = "u-s4t2ud-344c7ac48005872ccdc8d32895fdd3f04a44eaa0829909a6a022b7395fa4edd9";
  const REDIRECT_URI = "http://localhost:5173/Manage_42";

  const url = `https://api.intra.42.fr/oauth/authorize?client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}&response_type=code`;

  window.location.href = url;
};

getIP();

function Login({ setIsAuthenticated, setUser }){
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
	})}


  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch('http://localhost:8000/api/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (response.ok) {
        console.log('Login successful:', data)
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
        setError(data.error || 'Login failed')
      }
    } catch (err) {
      setError('Network error - is backend running?')
    } finally {
      setLoading(false)
    }
  }

return (
    <>
		<div className="login-container">
			<label>Login to OL'7</label>
			<form onSubmit={handleSubmit}>
		  		{error && <div className="error-message">{error}</div>}
		  	<div>
		  		<input
				    type="text"
				    name="email"
				    placeholder='email'
				    value={formData.email}
				    onChange={handleChange}
				    required 
				/>
			</div>
			<div>
		  	<input
			    type="password"
			    name="password"
			    placeholder='password'
			    value={formData.password}
			    onChange={handleChange}
			    required
			    	/>
			</div>
			<GoogleLogin
      onSuccess={(credentialResponse) => {
        console.log(credentialResponse)
        console.log(jwtDecode(credentialResponse.credential))
      }}
      onError={() => console.log("Login failed")}/>
      <button type="button" onClick={loginWith42}>Login with 42</button>
			<button type="submit" disabled={loading}>
		      		{loading ? 'Signing In...' : 'Sign In'} </button>
      </form>
		</div>
    </>
  )
}
export default Login