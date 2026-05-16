import { useState } from "react";
import { useNavigate } from 'react-router-dom'
import { getSelfUser } from '../services/api.service'
import '../components/layout/popup/Popup.css'
import '../index.css'

function PostRegister({ setIsSetup }){
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [step, setStep] = useState("choose")
    const [error, setError] = useState();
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
        setError('')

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
                setError(data.error || 'Failed to create an enterprise')
            }
        } catch (err) {
            setError("Network error - is backend running?");
        } finally {
            setLoading(false)
        }
    }

    const handleSubmitCollaborator = async (e) => {
        e.preventDefault()
        setError('')
        console.log("Code:", collData.code)

        try {
            const user = await getSelfUser()
            const response = await fetch('/api/invCodeVerify/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: user.email,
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
                setError(data.error || 'Failed to join an enterprise')
            }
        } catch (err) {
            setError("Network error - is backend running?");
        } finally {
            setLoading(false)
        }
    }

    /*const handleSkip = () => {
        setIsSetup(true)
        navigate("/home")
    }*/

    return (
    <div>
        <h2>Register Flow</h2>

        {step === "choose" && (
            <div>
                <p>You are?</p>
                <div className="buttons">
                    <button onClick={() => setStep("ente")}> Enterprise </button>
                    <button onClick={() => setStep("coll")}> Collaborator </button>
                </div>
            </div>
        )}

        {step === "ente" && (
            <div>
                <p>Register your enterprise</p>

                <div className="buttons">
                    <button onClick={() => setStep("enteForm")}> Yes, create </button>
                    <button onClick={() => setStep("choose")}> Go back </button>
                </div>
            </div>
        )}

        {step === "coll" && (
            <div>
                <p>Join a enterprise</p>

                <div className="buttons">
                    <button onClick={() => setStep("collForm")}> Yes, join </button>
                    <button onClick={() => setStep("choose")}> Go back </button>
                </div>
            </div>
        )}


        {step === "enteForm" && (
            <div className="login-container">
                <p>Create an Enterprise</p>
                    <form onSubmit={handleSubmitEnterprise}>
                        {error && <div className="error">{error}</div>}

                        <div>
                            <input
                                type="text"
                                name="name"
                                placeholder='Enterprise Name'
                                value={enteData.name}
                                onChange={handleChangeEnterprise}
                                required />
                        </div>

                        <div className="buttons">
                            <button type="submit" disabled={loading}>
                                {loading ? 'Creating...' : 'Create'}
                            </button>
                            <button onClick={() => setStep("ente")}> Go back </button>
                        </div>
                    </form>
            </div>
        )}


        {step === "collForm" && (
            <div className="login-container">
                <p>Join an Enterprise</p>
                    <form onSubmit={handleSubmitCollaborator}>
                        {error && <div className="error">{error}</div>}

                        <div>
                            <input
                                type="text"
                                name="code"
                                placeholder='Enterprise Code'
                                value={collData.code}
                                onChange={handleChangeCollaborator}
                                required />
                        </div>

                        <div className="buttons">
                            <button type="submit" disabled={loading}>
                                {loading ? 'Joining...' : 'Join'}
                            </button>
                            <button onClick={() => setStep("coll")}> Go back </button>
                        </div>
                    </form>
            </div>
        )}
    </div>
    )
}

export default PostRegister