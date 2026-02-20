import { useState } from "react"; //useState add functional componentes, when state changes componetn re-renders
import '../App.css'

function Login(){
	const [formData, setFormData] = useState({
		username: '',
		password: ''
	})

const handleChange = (e) => {
	setFormData({
		...formData,
		[e.target.name]: e.target.value
	})}

  const handleSubmit = (e) => {
    e.preventDefault()
    // TODO: Connect to backend
    console.log('Login attempt:', formData)
  }

  return (
  <div className="login-container">
      <h2>Login to Ol'7</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Username:</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Password:</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>
        <button type="submit">Sign In</button>
      </form>
    </div>
  )
}
export default Login