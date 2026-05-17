import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import '../index.css'
import { getUserContextLists } from '../services/api.service'

function Profile({ user, onLogout }){
    const navigate = useNavigate()
    const [profileUser, setProfileUser] = useState(null)
    const [contextLists, setContextLists] = useState({
        enterprises: [],
        workspaces: [],
        projects: [],
        tasks: []
    })
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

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
                setProfileUser(data)

                // Fetch live context lists using the returned user id
                const lists = await getUserContextLists(data.id)
                setContextLists(lists)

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
                                src={profileUser?.profile_picture || "https://static.vecteezy.com/system/resources/thumbnails/003/337/584/small/default-avatar-photo-placeholder-profile-icon-vector.jpg"}
                                alt="profile" width="150" height="150"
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
            </div>
        </>
    )
}

export default Profile

