import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import '../index.css'
import { getSelfUserCached, getUserContextLists, saveCachedUser, getWorkspaces } from '../services/api.service'

//  TODO create a page with a filter. default client-s.


function AllWorkspacesPage({ user, onLogout }) {
    const navigate = useNavigate()
    const [profileUser, setProfileUser] = useState(null)
    const [workspacesList, setWorkspacesList] = useState([])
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
                    // Keep both caches in sync so other pages can read enriched user data.
                    saveCachedUser(thisUser)
                    localStorage.setItem('user', JSON.stringify(thisUser))
                }
                setProfileUser(thisUser)
                const allVisibleWorkspaces = await getWorkspaces()
                setWorkspacesList(Array.isArray(allVisibleWorkspaces) ? allVisibleWorkspaces : [])
            } catch (err) {
                setError(err.message || 'Failed to load self user')
            } finally {
                setLoading(false)
            }
        }
        loadUser()
    }, [])

    return (
        <>
            <div>
                <h1>Welcome to all workspaces page</h1>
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
                            {workspacesList.map((obj) => (
                                <li key={obj.id}>
                                    <Link to={`/workspaces/${obj.id}`}>{obj.name}</Link>
                                </li>
                            ))}
                        </ul>
                    )
                )}
            </div>
        </>
    )
}

export default AllWorkspacesPage

