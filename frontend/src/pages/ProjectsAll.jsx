import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import '../index.css'
import { getSelfUserCached, getUserContextLists, saveCachedUser, getWorkspaceProjectsByWorkspaceID } from '../services/api.service'


function AllProjectsPage({ user, onLogout }) {
    const navigate = useNavigate()
    const [profileUser, setProfileUser] = useState(null)
    const [projectsList, setProjectsList] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const handleLogout = () => {
        onLogout()
        window.location.href = '/'
    }

    useEffect(() => {
        const loadUser = async () => {
            try {
                const data = await getSelfUserCached()
                let thisUser = Array.isArray(data) ? (data[0] || null) : data
                if (thisUser && !thisUser.contextLists) {
                    const contextLists = await getUserContextLists(thisUser.id)
                    thisUser = {
                        ...thisUser,
                        contextLists,
                    }
                    saveCachedUser(thisUser)
                    localStorage.setItem('user', JSON.stringify(thisUser))
                }
                setProfileUser(thisUser)
                if (thisUser?.contextLists) {
                    const workspacesList = thisUser.contextLists.workspaces || []
                    const projects = []
                    for (const workspace of workspacesList) {
                        const obj = await getWorkspaceProjectsByWorkspaceID(workspace.id)
                        projects.push(...(obj || []))
                    }
                    setProjectsList(projects)
                }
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


    return (
        <>
            <div>
                <h1>Welcome to all projects page</h1>
                {user && <p>Logged in as: <strong>{[user.first_name, user.last_name].filter(Boolean).join(' ') || user.email}</strong></p>}
                <button onClick={handleLogout}>Logout</button>
                <h2>Go back home</h2>
                <button onClick={() => navigate('/home')}>Home</button>
                {loading && <p>Loading...</p>}
                {error && <p style={{ color: 'red' }}>Error: {error}</p>}
                {!loading && !error && (
                    !profileUser ? (
                        <p>No information about user.</p>
                    ) : (
                        <ul>
                            {projectsList.map((obj) => (
                                <li key={obj.id}>
                                    <Link to={`/projects/${obj.id}`}>{obj.name}</Link>
                                </li>
                            ))}
                        </ul>
                    )
                )}
            </div>
        </>
    )
}

export default AllProjectsPage

