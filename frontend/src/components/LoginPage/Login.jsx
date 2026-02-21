import { useState } from "react"; //useState add functional componentes, when state changes componetn re-renders
import './Login.css'

function Login(){
	const [formData, setFormData] = useState({
		email: '',
		password: ''
	})

const handleChange = (e) => {
	setFormData({
		...formData,
		[e.target.name]: e.target.value
	})}

  const handleSubmit = (e) => {
    e.preventDefault()
    //if formData.email.
    // TODO: Connect to backend
    console.log('Login attempt:', formData)
  }

  return (
    <><head>
      <title>Login page</title>
    </head><div className="login-container">
        <label>Login to OL'7</label>
        <form onSubmit={handleSubmit}>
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
              type="password"
              name="password"
              placeholder='password'
              value={formData.password}
              onChange={handleChange}
              required />
          </div>
          <button type="submit">Sign In</button>
          <button type="submit">Sign Up</button>
        </form>
      </div></>
  )
}
export default Login