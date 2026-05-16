import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSelfUserCached, getUserContextLists, saveCachedUser, getWorkspaces, getAuthHeaders } from '../services/api.service'
import { Popup } from '../components/layout/popup/Popup'
import '../index.css'


function AllWorkspacesPage({ user, onLogout }) {
    const navigate = useNavigate()
    const [profileUser, setProfileUser] = useState(null)
    const [workspacesList, setWorkspacesList] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [buttonPopup, setButtonPopup] = useState(false)
    const [errorPop, setErrorPop] = useState('')
    const [formDataAddWorkspace, setFormDataAddWorkspace] = useState({
        name: "",
        enterprise_id: "",
    })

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
            } catch (err) {
                setError(err.message || 'Failed to load self user')
            } finally {
                setLoading(false)
            }
        }
        loadUser()
    }, [])

    useEffect(() => {
        const loadWorkspaces = async () => {
            try {
                const workspaces = await getWorkspaces()
                setWorkspacesList(Array.isArray(workspaces) ? workspaces : [])
            } catch (err) {
                console.error('Failed to load workspaces:', err)
            }
        }
        loadWorkspaces()
    }, [])

    useEffect(() => {
        if (profileUser?.contextLists?.enterprises?.[0]?.id) {
            setFormDataAddWorkspace((prev) => ({
                ...prev,
                enterprise_id: profileUser.contextLists.enterprises[0].id,
            }))
        }
    }, [profileUser])

    function handleChangeAddWorkspace(e) {
        const { name, value } = e.target;
        setFormDataAddWorkspace({
            ...formDataAddWorkspace,
            [name]: value,
        });
    }

    const handleSubmitAddWorkspace = async (e) => {
        e.preventDefault()
        setLoading(true)
        setErrorPop('')
    
        try {
            const response = await fetch('/api/workspaceCreate/', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    ...formDataAddWorkspace,

                })
            })
    
            const data = await response.json()

            if (response.ok) {
                setButtonPopup(false);
                await getSelfUserCached(true);
            } else {
                setErrorPop(typeof data === 'string' ? data : JSON.stringify(data))
            }
        } catch (err) {
            setErrorPop('Network error - is backend running?')
        } finally {
            setLoading(false)
            console.log(formDataAddWorkspace)
            //window.location.reload()
        }
    }



    const handleLogout = () => {
        onLogout()
        window.location.href = '/'
    }

    const canAddWorkspace = (profileUser?.contextLists?.enterprises || []).filter((
        enterprise) => enterprise?.id && enterprise?.role && enterprise?.role !== 'member')

    return (
        <>
            <main>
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
                        <>
                            {canAddWorkspace && (
                                <button onClick={() => setButtonPopup(true)}>Add</button>
                            )}
                        <ul>
                            {workspacesList.map((obj) => (
                                <li key={obj.id}>
                                    <Link to={`/workspaces/${obj.id}`}>{obj.name}</Link>
                                </li>
                            ))}
                        </ul>
                    </>
                    )
                )}
            </div>
            </main>
                <Popup trigger={buttonPopup} setTrigger={setButtonPopup}>
                    <h3>Create Workspace</h3>
                    <form onSubmit={handleSubmitAddWorkspace}>
                        {errorPop && <div className="error">{errorPop}</div>}
                        <input
                            type="text"
                            name="name"
                            placeholder="Workspace name"
                            value={formDataAddWorkspace.name}
                            onChange={handleChangeAddWorkspace}
                            required
                        />
                        <div className="buttons">
                            <button type="submit">Add</button>
                        </div>
                    </form>
                </Popup>
        </>
    )
}

export default AllWorkspacesPage

