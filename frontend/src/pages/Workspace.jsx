import { useNavigate, useParams, Link } from 'react-router-dom'
import { getWorkspaceById, getWorkspaceMembersByWorkspaceId, getWorkspaceProjectsByWorkspaceID, getAuthHeaders } from '../services/api.service'
import { useState, useEffect } from 'react'
import { Popup } from '../components/layout/popup/Popup'


function WorkspacePage() {
    const navigate = useNavigate()
    const [workspace, setWorkspace] = useState(null)
    const [workspaceMembers, setWorkspaceMembers] = useState([])
    const [workspaceProjects, setWorkspaceProjects] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const { workspaceid } = useParams()
    const [buttonPopup, setButtonPopup] = useState(false)
    const [formDataAddProject, setFormDataAddProject] = useState({ name: '', description: '' })
    const [errorPop, setErrorPop] = useState('')
    const [buttonPopupMember, setButtonPopupMember] = useState(false)
    const [formDataAddMember, setFormDataAddMember] = useState({ user_id: '', role: 'member' })
    const [errorPopMember, setErrorPopMember] = useState('')
    const [availableUsersToAdd, setAvailableUsersToAdd] = useState([])
    const currentUser = JSON.parse(localStorage.getItem('user') || 'null')
    const currentMember = workspaceMembers.find(obj => obj.user?.id === currentUser?.id)
    const canAddProject = currentMember?.role === 'admin' || currentMember?.role === 'owner'
    const [formDataAddProject, setFormDataAddProject] = useState({
        name: "",
        description: "",
        due_date: "",
        workspace_id: "",
    })

    useEffect(() => {
        const loadWorkspace = async () => {
            try {
                const [workspaceData, workspaceMembers, workspaceProjects] = await Promise.all([
                    getWorkspaceById(workspaceid),
                    getWorkspaceMembersByWorkspaceId(workspaceid),
                    getWorkspaceProjectsByWorkspaceID(workspaceid)
                ])
                setWorkspace(Array.isArray(workspaceData) ? (workspaceData[0] || null) : workspaceData)
                setWorkspaceMembers(Array.isArray(workspaceMembers) ? workspaceMembers : [])
                setWorkspaceProjects(Array.isArray(workspaceProjects) ? workspaceProjects : [])
            } catch (err) {
                setError(err.message || 'Failed to load workspace')
            } finally {
                setLoading(false)
            }
        }
        loadWorkspace()
    }, [])

    useEffect(() => {
        if (!buttonPopupMember) return
        const loadUsers = async () => {
            try {
                const allUsers = await getUsers()
                const memberUserIds = new Set(workspaceMembers.map(m => m.user?.id))
                setAvailableUsersToAdd(allUsers.filter(u => !memberUserIds.has(u.id)))
            } catch (err) {
                setErrorPopMember('Failed to load users')
            }
        }
        loadUsers()
    }, [buttonPopupMember])

    const handleChangeAddProject = (e) => {
        setFormDataAddProject(prev => ({ ...prev, [e.target.name]: e.target.value }))
    }

    const handleSubmitAddProject = async (e) => {
        e.preventDefault()
        setErrorPop('')
        try {
            const response = await fetch('/api/projectCreate/', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    ...formDataAddProject,
                    workspace_id: Number(workspaceid),
                })
            })
            const data = await response.json()
            if (response.ok) {
                setButtonPopup(false)
                window.location.reload()
            } else {
                setErrorPop(typeof data === 'string' ? data : JSON.stringify(data))
            }
        } catch (err) {
            setErrorPop('Network error - is backend running?')
        }
    }

    const handleChangeAddMember = (e) => {
        setFormDataAddMember(prev => ({ ...prev, [e.target.name]: e.target.value }))
    }

    const handleSubmitAddMember = async (e) => {
        e.preventDefault()
        setErrorPopMember('')
        try {
            const response = await fetch(`/api/workspace_members`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...getAuthHeaders()
                },
                body: JSON.stringify({
                    workspace_id: workspaceid,
                    member_id: formDataAddMember.user_id,
                    role: formDataAddMember.role
                })
            })
            if (!response.ok) throw new Error('Failed to add member')
            const newMember = await response.json()
            setButtonPopupMember(false)
            await getSelfUserCached(true);
            window.location.reload();
        } catch (err) {
            setErrorPopMember(err.message || 'Failed to add member')
        }
    }

return (
    <div>
        <main>
            <button onClick={() => navigate('/home')}>Home</button>
            {loading && <p>Loading...</p>}
                {error && <p style={{ color: 'red' }}>Error: {error}</p>}
                {!loading && !error && (
                    !workspace ? (
                        <p>No information about the workspace.</p>
                    ) : (
                        <ul>
                            <h1><strong>workspace name</strong> {workspace.name || '-'}</h1>
                            <strong>Workspace </strong> {workspace.id || '-'}
                            <li>
                                <strong>Members: </strong>
                                {canAddProject && (
                                    <button onClick={() => setButtonPopupMember(true)}>Add</button>
                                )}
                                <br></br>
                                {workspaceMembers.length > 0 ? (
                                    <ul>
                                        {workspaceMembers.map((member) => (
                                            <li key={member.id}> {/* TODO distinguish member from owner */}
                                                <Link to={`/users/${member.user?.id}`}>{[member.user?.first_name, member.user?.last_name].filter(Boolean).join(' ') || member.user?.email || '-'}</Link>
                                            </li>
                                        ))}
                                    </ul>
                                ) : '-'}

                                <strong>Projects: </strong>
                                {canAddProject && (
                                    <button onClick={() => setButtonPopup(true)}>Add</button>
                                )}<br></br>
                                {workspaceProjects.length > 0 ? (
                                    <ul>
                                        {workspaceProjects.map((project) => (
                                            <li key={project.id}>
                                                <Link to={`/projects/${project.id}`}>{project.name || '-'}</Link>
                                            </li>
                                        ))}
                                    </ul>
                                ) : '-'}
                            </li>
                        </ul>
                                    )
                            )}
      </main>
        <Popup trigger={buttonPopup} setTrigger={setButtonPopup}>
            <h3>Create project</h3>
            <form onSubmit={handleSubmitAddProject}>
            {errorPop && <div className="error">{errorPop}</div>}
                <input
                    type="text"
                    name="name"
                    placeholder="Name"
                    value={formDataAddProject.name}
                    onChange={handleChangeAddProject}
                    required
                />
                <textarea
                    name="description"
                    placeholder="Description"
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
                    <button type="submit"> Add </button>
                </div>
            </form>
        </Popup>
        <Popup trigger={buttonPopupMember} setTrigger={setButtonPopupMember}>
            <h3>Add Member</h3>
            <form onSubmit={handleSubmitAddMember}>
                {errorPopMember && <div className="error">{errorPopMember}</div>}
                <select
                    name="user_id"
                    value={formDataAddMember.user_id}
                    onChange={handleChangeAddMember}
                    required
                >
                    <option value="">Select user</option>
                    {availableUsersToAdd.map((user) => (
                        <option key={user.id} value={user.id}>
                            {[user.first_name, user.last_name].filter(Boolean).join(' ') || user.email || `User ${user.id}`}
                        </option>
                    ))}
                </select>
                <select
                    name="role"
                    value={formDataAddMember.role}
                    onChange={handleChangeAddMember}
                    required
                >
                    <option value="member">member</option>
                    <option value="admin">admin</option>
                </select>
                <div className="buttons">
                    <button type="submit" disabled={availableUsersToAdd.length === 0}> Add </button>
                </div>
            </form>
        </Popup>
    </div>
  )
}

export default WorkspacePage