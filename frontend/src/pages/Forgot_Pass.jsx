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


function ForgotPassword() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    password_confirm: "",
    code: ""
  })

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

	const handleChange = (e) => {
		const { name, type, value, checked } = e.target;
		setFormData({
			...formData,
			[name]: type === 'checkbox' ? checked : value
		})
	}

  const getButtonText = () => {
    if (loading) {
      if (step === 1) return "Checking...";
      if (step === 2) return "Verifying code...";
      if (step === 3) return "Resetting...";
    } else {
      if (step === 1) return "Continue";
      if (step === 2) return "Verify Code";
      if (step === 3) return "Reset Password";
    }
  }

  const handleResend = async () => {
    
    try {
      const response = await fetch('http://localhost:8000/api/request/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email })
      });

      const data = await response.json();

      if (!response.ok)
      {
        setErrors(data)
      }

    } catch (err) {
      console.log(err)
			setErrors({ general: ["Network error - is backend running?"] });
    }
  }

	const handleSubmit = async (e) => {
		e.preventDefault()
		setLoading(true)
		setErrors('')

		try {
      if (step === 1) {
        const response = await fetch('http://localhost:8000/api/request/', {
				  method: 'POST',
				  headers: {
					'Content-Type': 'application/json',
				  },
				  body: JSON.stringify(formData)
			  })

			  const data = await response.json()

        console.log(data)
        
        if (response.ok) {
          setStep(2)
        } else {
          setErrors(data)
        }
      }

      else if (step === 2) {
        const response = await fetch('http://localhost:8000/api/verify/', {
				  method: 'POST',
				  headers: {
					'Content-Type': 'application/json',
				  },
				  body: JSON.stringify(formData)
			  })

			  const data = await response.json()

        console.log(data)

        if (response.ok) {
          setStep(3)
        } else {
          setErrors(data)
        }
      }

      else if (step === 3) {
        const response = await fetch('http://localhost:8000/api/reset/', {
				  method: 'POST',
				  headers: {
					'Content-Type': 'application/json',
				  },
				  body: JSON.stringify(formData)
			  })

			  const data = await response.json()

        console.log(data)

        if (response.ok) {
          navigate('/login')
        } else {
          setErrors(data)
        }
      }
		} catch (err) {
      console.log(err)
			setErrors({ general: ["Network error - is backend running?"] });
		} finally {
			setLoading(false)
		}
	}

  return (
    <div className="login-container">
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

        {step === 1 && ( //check for valid email
          <>
            <div>
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={loading}
              />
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

            <div className="forgot-email-des">
              <p>Enter your email to reset your password.</p>
            </div>
          </>
        )}

        {step === 2 && ( //check for valid code
          <>
            <div>
              <input
                type="string"
                name="code"
                placeholder="code"
                value={formData.code}
                onChange={handleChange}
                required
                disabled={loading}
              />

              <button type="button" onClick={handleResend}>
                {"Resend Code"}
              </button>

            </div>

            {errors.code && (
            <div className="error-container">
              <ul className="error-text">
              {errors.code.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
              </ul>
            </div>
            )}
          </>
        )}

        {step === 3 && ( //change
          <>
            <div>
              <input
                type="password"
                name="password"
                placeholder="password"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <div>
              <input
                type="password"
                name="password_confirm"
                placeholder="password confirm"
                value={formData.password_confirm}
                onChange={handleChange}
                required
                disabled={loading}
              />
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

          </>
        )}

        <button type="submit" disabled={loading}>
          {getButtonText()}
        </button>

      </form>
    </div>
  )
}

export default ForgotPassword