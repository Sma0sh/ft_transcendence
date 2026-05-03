import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import '../index.css'
import './styles/Popup.css'
import { getSelfUserCached, getUserContextLists, saveCachedUser } from '../services/api.service'

function Profile({ user, onLogout }){
    const navigate = useNavigate()
    const [profileUser, setProfileUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [errorPop, setErrorPop] = useState('')
    //popup
    const [showPopupAddTask, setShowPopupAddTask] = useState(false)
    const [formDataAddTask, setFormDataAddTask] = useState({
        email: "",
        name: "",
        description: "",
        priority: 0,
        dueDate: ""
    })

    useEffect(() => {
        const loadUser = async () => {
            const data = await getSelfUserCached();

            setFormDataAddTask((prev) => ({
                ...prev,
                email: data.email,
            }));
        };
        loadUser();
    }, []);

    function handleChangeAddTask(e) {
        const { name, value } = e.target;
        setFormDataAddTask({
            ...formDataAddTask,
            [name]: value
        });
    }

    const handleSubmitAddTask = async (e) => {
        e.preventDefault()
        setLoading(true)
        setErrorPop('')
    
        try {
            const response = await fetch('/api/taskCreate/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formDataAddTask)
            })
    
            const data = await response.json()
            console.log(data);

            if (response.ok) {
                setShowPopupAddTask(false);
            } else {
                setErrorPop(data)
            }
        } catch (err) {
            setErrorPop('Network error - is backend running?')
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = () => {
        onLogout()
        window.location.href = '/'
    }

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetch('/api/users/me/', {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('authToken')}`
                    }
                })

                if (!res.ok) {
                    const err = await res.json().catch(() => ({}))
                    throw new Error(err.detail || 'Failed to load user')
                }

                const data = await res.json()
                console.log("API RESPONSE:", data)
                setProfileUser(data)
            } catch (e) {
                console.error(e)
                setError(e.message || 'Failed to load user')
            } finally {
                setLoading(false)
            }
        }

        load()
    }, [])

    // prevent undifined behavior from the lists
    const contextLists = profileUser?.contextLists || {}
    const enterprises = contextLists.enterprises || []
    const workspaces = contextLists.workspaces || []
    const projects = contextLists.projects || []
    const tasks = contextLists.tasks || []

    return (
        <>
            <div>
                <h1>Welcome to your profile page</h1>
                <div className='buttons'>
                    <button onClick={() => navigate('/home')}>Home</button>
                    <button onClick={() => navigate('/edit-profile')}>Edit Profile</button>
                    <button onClick={handleLogout}>Logout</button>
                    <button onClick={() => setShowPopupAddTask(true)}> Add Task </button>
                </div>
                <h2>Your profile</h2>

                {loading && <p>Loading...</p>}
                {error && <p style={{ color: 'red' }}>Error: {error}</p>}
                {!loading && !error && (
                    !profileUser ? (
                        <p>No information about user.</p>
                    ) : (
                        <ul>
                            <img
                                src={profileUser?.profile_picture}
                                alt="profile"
                            />
                            <li><strong>First name:</strong> {profileUser?.first_name || '-'}</li>
                            <li><strong>Last name:</strong> {profileUser?.last_name || '-'}</li>
                            <li><strong>Email:</strong> {profileUser?.email || '-'}</li>
                            <li><strong>Enterprise:</strong></li>
                            <ul>
                                {enterprises.map((obj) => (
                                    <li key={obj.id}>
                                        <Link to={`/enterprise/${obj.id}`}>{obj.name}</Link>
                                    </li>
                                ))}
                            </ul>
                            <li><strong>Workspaces:</strong></li>
                            <ul>
                                {workspaces.map((obj) => (
                                    <li key={obj.id}>
                                        <Link to={`/workspaces/${obj.id}`}>{obj.name}</Link>
                                    </li>
                                ))}
                            </ul>
                            <li><strong>Projects:</strong></li>
                            <ul>
                                {projects.map((obj) => (
                                    <li key={obj.id}>
                                        <Link to={`/projects/${obj.id}`}>{obj.name}</Link>
                                    </li>
                                ))}
                            </ul>
                            <li><strong>Tasks: </strong></li>
                            <ul>
                                {tasks.map((obj) => (
                                    <li key={obj.id}>
                                        <Link to={`/tasks/${obj.id}`}>{obj.name}</Link>
                                    </li>
                                ))}
                                
                            </ul>
                        </ul>
                    )
                )}

                {/* Popup Task */}
                {showPopupAddTask && (
                    <div className='overlay'>
                        <div className='popup'>
                            <h3>Create Task</h3>

                            <form onSubmit={handleSubmitAddTask}>
                            {error && <div className="error">{error}</div>}
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Name"
                                    value={formDataAddTask.name}
                                    onChange={handleChangeAddTask}
                                    required
                                />

                                <textarea
                                    name="description"
                                    placeholder="Description"
                                    value={formDataAddTask.description}
                                    onChange={handleChangeAddTask}
                                    required
                                />

                                <input
                                    type="number"
                                    name="priority"
                                    value={formDataAddTask.priority}
                                    onChange={handleChangeAddTask}
                                    required
                                />

                                <input
                                    type="date"
                                    name="dueDate"
                                    value={formDataAddTask.dueDate}
                                    onChange={handleChangeAddTask}
                                    required
                                />

                                <div className="buttons">
                                    <button type="submit"> Add </button>
                                    <button type="button" onClick={() => setShowPopupAddTask(false)}> Close </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

            </div>
        </>
    )
}

export default Profile

