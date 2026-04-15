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
    //popup
    const [showPopup, setShowPopup] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        status: "todo",
        priority: 0
    })

    function handleChange(e) {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    }

    function handleSubmit(e) {
        e.preventDefault();
        console.log(formData);
    }

    const handleLogout = () => {
        onLogout()
        window.location.href = '/'
    }

    useEffect(() => {
        const loadUser = async () => {
            try {
                const data = await getSelfUserCached()
                console.log(data);
                let thisUser = Array.isArray(data) ? (data[0] || null) : data
                if (thisUser && !thisUser.contextLists) {
                    const contextLists = await getUserContextLists(thisUser.id)
                    thisUser = {
                        ...thisUser,
                        contextLists,
                    }
                    // Keep both caches in sync so other pages can read enriched user data.
                    saveCachedUser(thisUser)
                    localStorage.setItem('user', JSON.stringify(thisUser))
                }
                setProfileUser(thisUser)
            } catch (err) {
                setError(err.message || 'Failed to load self user')
            } finally {
                setLoading(false)
            }
        }
        loadUser()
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
                    <button onClick={handleLogout}>Logout</button>
                    <button onClick={() => setShowPopup(true)}> Add Task </button>
                </div>
                <h2>Your profile</h2>

                {loading && <p>Loading...</p>}
                {error && <p style={{ color: 'red' }}>Error: {error}</p>}
                {!loading && !error && (
                    !profileUser ? (
                        <p>No information about user.</p>
                    ) : (
                        <ul>
                            <li><strong>First name:</strong> {profileUser.first_name || '-'}</li>
                            <li><strong>Last name:</strong> {profileUser.last_name || '-'}</li>
                            <li><strong>Email:</strong> {profileUser.email || '-'}</li>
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
                {showPopup && (
                    <div className='overlay'>
                        <div className='popup'>
                            <form onSubmit={handleSubmit}>

                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Name"
                                    value={formData.name}
                                    onChange={handleChange}
                                />

                                <textarea
                                    name="description"
                                    placeholder="Description"
                                    value={formData.description}
                                    onChange={handleChange}
                                />

                                <input
                                    type="number"
                                    name="priority"
                                    value={formData.priority}
                                    onChange={handleChange}
                                />

                                <div className="buttons">
                                    <button type="submit">Add</button>
                                    <button type="button" onClick={() => setShowPopup(false)}> Close </button>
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

