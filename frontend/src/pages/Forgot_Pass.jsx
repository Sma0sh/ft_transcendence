import { useState } from "react"; //useState add functional componentes, when state changes componetn re-renders
import { useNavigate } from 'react-router-dom'
import { validateEmail, validatePassword, validatePasswordMatch } from '../utils/validation'
import Button from "../components/layout/btn/Button"
import FieldError, { inputErrorClass } from '../components/layout/form/FieldError'

function ForgotPassword() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: sessionStorage.getItem("fpEmail") || "",
    password: "",
    password_confirm: "",
    code: ""
  })
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(() => {
    return sessionStorage.getItem("fpStep") || "1"
  })

	const handleChange = (e) => {
		const { name, type, value, checked } = e.target;
		setFormData({
			...formData,
			[name]: type === 'checkbox' ? checked : value
		})
	}

  const getButtonText = () => {
    if (loading) {
      if (step === "1") return "Checking...";
      if (step === "2") return "Verifying code...";
      if (step === "3") return "Resetting...";
    } else {
      if (step === "1") return "Continue";
      if (step === "2") return "Verify Code";
      if (step === "3") return "Reset Password";
    }
  }

  const handleResend = async () => {
    try {
      const response = await fetch('/api/request/', {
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
		setErrors({})

		if (step === "1") {
			const emailErr = validateEmail(formData.email)
			if (emailErr) { setErrors({ email: [emailErr] }); setLoading(false); return }
		}
		if (step === "2") {
			const code = (formData.code || '').trim()
			if (!code || !/^\d{6}$/.test(code)) {
				setErrors({ code: ['Please enter a valid 6-digit code'] }); setLoading(false); return
			}
		}
		if (step === "3") {
			const validationErrors = {}
			const pwErrors = validatePassword(formData.password)
			if (pwErrors) validationErrors.password = pwErrors
			const matchErr = validatePasswordMatch(formData.password, formData.password_confirm)
			if (matchErr) (validationErrors.password = validationErrors.password || []).push(matchErr)
			if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); setLoading(false); return }
		}

		try {
      if (step === "1") {
        const response = await fetch('/api/request/', {
				  method: 'POST',
				  headers: {
					'Content-Type': 'application/json',
				  },
				  body: JSON.stringify(formData)
			  })

			  const data = await response.json()
        
        if (response.ok) {
          nextStep("2")
        } else {
          setErrors(data)
        }
      }

      else if (step === "2") {
        const response = await fetch('/api/verify/', {
				  method: 'POST',
				  headers: {
					'Content-Type': 'application/json',
				  },
				  body: JSON.stringify(formData)
			  })

			  const data = await response.json()


        if (response.ok) {
          nextStep("3")
        } else {
          setErrors(data)
        }
      }

      else if (step === "3") {
        const response = await fetch('/api/reset/', {
				  method: 'POST',
				  headers: {
					'Content-Type': 'application/json',
				  },
				  body: JSON.stringify(formData)
			  })

			  const data = await response.json()

        if (response.ok) {
          clearSession()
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

  const nextStep = (newStep) => {
    sessionStorage.setItem("fpStep", newStep)
    sessionStorage.setItem("fpEmail", formData.email)
    setStep(newStep)
  } 

  const clearSession = () => {
    sessionStorage.removeItem("fpStep")
    sessionStorage.removeItem("fpEmail")
  }

  return (
    <div className="min-h-screen bg-slate-800 flex items-center justify-center px-4">
      <div className="w-full max-w-sm flex flex-col gap-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          {errors.general && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
            <ul>
            {errors.general.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
            </ul>
          </div>
          )}

          {step === "1" && ( //check for valid email
            <>
              <div>
                <h2 className="text-white text-lg font-medium mb-1">Email address</h2>
                <p className="text-gray-500 text-sm">We need the email address linked to your account. Please enter it below.</p>
              </div>

            <div className="grid grid-rows-1 gap-1.5">
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={loading}
                className={`bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errors, 'email')}`}
              />
              <FieldError errors={errors} field="email" />
            </div>
            </>
          )}

          {step === "2" && ( //check for valid code
            <>
              <div>
                <h2 className="text-white text-lg font-medium mb-1">Check your email</h2>
                <p className="text-gray-500 text-sm">We sent a 6-digit code to your email. Enter it below.</p>
              </div>    

              <div className="grid grid-rows-1 gap-1.5">
              
                      <label className="text-xs text-gray-500 uppercase tracking-widest mb-2 block">Verification code</label>
                      <input
                        type="string"
                        name="code"
                        placeholder="000000"
                        value={formData.code}
                        onChange={handleChange}
                        required
                        disabled={loading}
                        className={`w-full bg-white/5 border border-white/10 text-white placeholder-gray-600 px-4 py-2.5 rounded-lg text-xl tracking-widest text-center font-mono focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errors, 'code')}`}
                      />
                      <FieldError errors={errors} field="code" />

                <p className="text-center text-sm text-gray-500">
                  Didn't receive it?{" "}
                  <Button type="button" action={handleResend} variant="inline">Resend code</Button>
                </p>

              </div>

            </>
          )}

          {step === "3" && ( //change
            <>
              <div>
                <h2 className="text-white text-lg font-medium mb-1">New Password</h2>
                <p className="text-gray-500 text-sm">Set your new password.</p>
              </div> 

              <div className="grid grid-rows-2 gap-1.5">
                <input
                  type="password"
                  name="password"
                  placeholder="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  className={`bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errors, 'password')}`}
                />

                <input
                  type="password"
                  name="password_confirm"
                  placeholder="password confirm"
                  value={formData.password_confirm}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  className={`bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errors, 'password')}`}
                />
                <FieldError errors={errors} field="password" />
              </div>

            </>
          )}

          <Button type="submit" disabled={loading} variant="submit">{getButtonText()}</Button>

        </form>
      </div>
    </div>
)}

export default ForgotPassword