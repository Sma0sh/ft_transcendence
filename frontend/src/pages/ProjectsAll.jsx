import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSelfUserCached, getUserContextLists, saveCachedUser, getProjects, getAuthHeaders } from '../services/api.service'
import { Popup } from '../components/layout/popup/Popup'
import '../index.css'


function AllProjectsPage({ user, onLogout }) {
    const navigate = useNavigate()
    const [profileUser, setProfileUser] = useState(null)
    const [projectsList, setProjectsList] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [buttonPopup, setButtonPopup] = useState(false)
    const [errorPop, setErrorPop] = useState('')
    const [formDataAddProject, setFormDataAddProject] = useState({
        name: "",
        description: "",
        due_date: "",
        workspace_id: "",
    })

    function handleChangeAddProject(e) {
        const { name, value } = e.target;
        setFormDataAddProject({
            ...formDataAddProject,
            [name]: value
        });
    }

    const handleSubmitAddProject = async (e) => {
        e.preventDefault()
        setLoading(true)
        setErrorPop('')
    
        try {
            const response = await fetch('/api/projectCreate/', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    ...formDataAddProject,
                    workspace_id: Number(formDataAddProject.workspace_id),
                })
            })
    
            const data = await response.json()
            console.log(data);

            if (response.ok) {
                setButtonPopup(false);
                await getSelfUserCached(true);
                window.location.reload();
            } else {
                setErrorPop(typeof data === 'string' ? data : JSON.stringify(data))
            }
        } catch (err) {
            setErrorPop('Network error - is backend running?')
        } finally {
            setLoading(false)
        }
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

                const allowedWorkspaces = (thisUser?.contextLists?.workspaces || []).filter(
                    (workspace) => workspace?.id && workspace?.role && workspace.role !== 'member'
                )
                if (allowedWorkspaces.length > 0) {
                    setFormDataAddProject((prev) => ({
                        ...prev,
                        workspace_id: prev.workspace_id || allowedWorkspaces[0].id,
                    }))
                }

                setProfileUser(thisUser)
                const allVisibleProjects = await getProjects()
                setProjectsList(Array.isArray(allVisibleProjects) ? allVisibleProjects : [])
            } catch (err) {
                setError(err.message || 'Failed to load self user')
            } finally {
                setLoading(false)
            }
        }
        loadUser()
    }, [])

    const adminWorkspaces = (profileUser?.contextLists?.workspaces || []).filter(
        (workspace) => workspace?.id && workspace?.role && workspace.role !== 'member'
    )
    const canAddProject = adminWorkspaces.length > 0

    return (
        <>
            <main>
            <div>
                <h1>Welcome to all projects page</h1>
                {user && <p>Logged in as: <strong>{[user.first_name, user.last_name].filter(Boolean).join(' ') || user.email}</strong></p>}
                <h2>Go back home</h2>
                <button onClick={() => navigate('/home')}>Home</button>
                {loading && <p>Loading...</p>}
                {error && <p style={{ color: 'red' }}>Error: {error}</p>}
                {!loading && !error && (
                    !profileUser ? (
                        <p>No information about user.</p>
                    ) : (
                        <>
                            {canAddProject && (
                                <button onClick={() => setButtonPopup(true)}>Add</button>
                            )}
                            <br></br>
                            <ul>
                                {projectsList.map((obj) => (
                                    <li key={obj.id}>
                                        <Link to={`/projects/${obj.id}`}>{obj.name}</Link>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )
                )}
            </div>
            </main>
            <Popup trigger={buttonPopup} setTrigger={setButtonPopup}>
                <h3>Create Project</h3>
                <form onSubmit={handleSubmitAddProject}>
                    {errorPop && <div className="error">{errorPop}</div>}
                    <select
                        name="workspace_id"
                        value={formDataAddProject.workspace_id}
                        onChange={handleChangeAddProject}
                        required
                    >
                        <option value="">Select workspace</option>
                        {adminWorkspaces.map((workspace) => (
                            <option key={workspace.id} value={workspace.id}>
                                {workspace.name || `Workspace ${workspace.id}`}
                            </option>
                        ))}
                    </select>
                    <input
                        type="text"
                        name="name"
                        placeholder="Project name"
                        value={formDataAddProject.name}
                        onChange={handleChangeAddProject}
                        required
                    />
                    <textarea
                        name="description"
                        placeholder="Project description"
                        value={formDataAddProject.description}
                        onChange={handleChangeAddProject}
                        required
                    />
                    <input
                        type="date"
                        name="due_date"
                        value={formDataAddProject.due_date}
                        onChange={handleChangeAddProject}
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

export default AllProjectsPage

