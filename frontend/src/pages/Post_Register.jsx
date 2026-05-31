import { useState } from "react";
import { useNavigate } from 'react-router-dom'
import { getSelfUser, getAuthHeaders } from '../services/api.service'
import { validateName, LIMITS } from '../utils/validation'
import Button from "../components/layout/btn/Button"
import FieldError, { inputErrorClass } from '../components/layout/form/FieldError'

function PostRegister({ setIsSetup }){
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [step, setStep] = useState("choose")
    const [errors, setErrors] = useState({})
    const [enteData, setEnteData] = useState({
        name: '',
    })
    const [collData, setCollData] = useState({
        code: '',
    })

    const handleChangeEnterprise = (e) => {
        setEnteData({
            ...enteData,
            [e.target.name]: e.target.value
        })
    }

    const handleChangeCollaborator = (e) => {
        setCollData({
            ...collData,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmitEnterprise = async (e) => {
        e.preventDefault()
        setErrors({})

        const nameErr = validateName(enteData.name, 'Enterprise name', LIMITS.ENTERPRISE_NAME_MAX)
        if (nameErr) { setErrors({ name: [nameErr] }); return }

        try {
            const user = await getSelfUser()
            const response = await fetch('/api/setupEnterprise/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: user.email,
                    name: enteData.name
                })
            })

            const data = await response.json()
            console.log(data)

            if (response.ok) {
                
                const user = JSON.parse(localStorage.getItem('user') || '{}')
                const updatedUser = {
                    ...user,
                    isSetup: true
                }
                localStorage.setItem('user', JSON.stringify(updatedUser))

                setIsSetup(true)
                navigate('/home')
            } else {
                setErrors({ general: [data.error || 'Failed to create an enterprise'] })
            }
        } catch {
            setErrors({ general: ["Network error - is backend running?"] })
        } finally {
            setLoading(false)
        }
    }

    const handleSubmitCollaborator = async (e) => {
        e.preventDefault()
        setErrors({})

        if (!(collData.code || '').trim()) { setErrors({ code: ['Invite code is required'] }); return }

        try {
            const response = await fetch('/api/invCodeVerify/', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    code: collData.code
                })
            })

            const data = await response.json()
            console.log(data)

            if (response.ok) {
                const user = JSON.parse(localStorage.getItem('user') || '{}')
                const updatedUser = {
                    ...user,
                    isSetup: true
                }
                localStorage.setItem('user', JSON.stringify(updatedUser))
                setIsSetup(true)
                navigate('/home')
            } else {
                setErrors({ general: [data.error || 'Failed to join an enterprise'] })
            }
        } catch {
            setErrors({ general: ["Network error - is backend running?"] })
        } finally {
            setLoading(false)
        }
    }

    return (
    <div className="min-h-screen bg-slate-800 flex items-center justify-center px-4">
		<div className="w-full max-w-sm flex flex-col gap-6">

            {step === "choose" && (
                <div className="space-y-8">
                    <div>
                        <h2 className="text-white text-lg font-medium mb-1">Hello.</h2>
                        <p className="text-gray-500 text-sm">How would you like to get started?
                            Whether you're creating a new enterprise or joining an existing one, we'll get you set up.</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <Button action={() => setStep("enteForm")}> Enterprise </Button>
                        <Button action={() => setStep("collForm")} variant="outline"> Collaborator </Button>
                    </div>
                </div>
            )}

            {step === "enteForm" && (
                <div className="space-y-8">
                    <p className="text-2xl font-semibold text-white text-center">Create an Enterprise</p>
                    <form onSubmit={handleSubmitEnterprise} className="space-y-4">
                        {errors.general && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">{Array.isArray(errors.general) ? errors.general.join('. ') : errors.general}</div>}

                        <div>
                            <p className="text-gray-500 text-sm">Start your enterprise.
                                Set up your space and start inviting people.</p>
                        </div>

                        <input
                            type="text"
                            name="name"
                            placeholder='Enterprise Name'
                            value={enteData.name}
                            onChange={handleChangeEnterprise}
                            required
                            className={`w-full bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errors, 'name')}`}
                        />
                        <FieldError errors={errors} field="name" />
                        

                        <div className="grid grid-cols-2 gap-4">
                            <Button type="submit" disabled={loading}>
                                {loading ? 'Creating...' : 'Create'}
                            </Button>
                            <Button action={() => setStep("choose")} variant="outline"> 
                                Go Back 
                            </Button>
                        </div>
                    </form>
                </div>
            )}


            {step === "collForm" && (
                <div className="space-y-8">
                    <p className="text-2xl font-semibold text-white text-center">Join an Enterprise</p>
                    <form onSubmit={handleSubmitCollaborator} className="space-y-4">
                        {errors.general && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">{Array.isArray(errors.general) ? errors.general.join('. ') : errors.general}</div>}

                        <div>
                            <p className="text-gray-500 text-sm">Join a enterprise.
                                Ask your owner for an invite code to get started.</p>
                        </div>

                        <input
                            type="text"
                            name="code"
                            placeholder='Enterprise Code'
                            value={collData.code}
                            onChange={handleChangeCollaborator}
                            required
                            className={`w-full bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errors, 'code')}`}
                            />
                        <FieldError errors={errors} field="code" />

                        <div className="grid grid-cols-2 gap-4">
                            <Button type="submit" disabled={loading}>
                                {loading ? 'Joining...' : 'Join'}
                            </Button>
                            <Button action={() => setStep("choose")} variant="outline"> 
                                Go Back 
                            </Button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    </div>
)}

export default PostRegister