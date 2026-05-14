import { useNavigate, useParams, Link } from 'react-router-dom'
import { getWorkspaceById, getWorkspaceMembersByWorkspaceId, getWorkspaceProjectsByWorkspaceID, getEnterpriseMembersByEnterpriseId, getAuthHeaders, getSelfUserCached, getValueFromLink} from '../services/api.service'
import { useState, useEffect } from 'react'
import { Popup } from '../components/layout/popup/Popup'


function WorkspacePage() {
    const navigate = useNavigate()
    const [workspace, setWorkspace] = useState(null)
    const [workspaceMembers, setWorkspaceMembers] = useState([])
    const [enterpriseMembers, setEnterpriseMembers] = useState([])
    const [workspaceProjects, setWorkspaceProjects] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const { workspaceid } = useParams()
    const [buttonPopup, setButtonPopup] = useState(false)
    const [buttonEdit, setButtonEdit] = useState(false)
    const [buttonDelete, setButtonDelete] = useState(false)
    const [editMode, setEditMode] = useState(false)
    const [errorPop, setErrorPop] = useState('')
    const [buttonPopupMember, setButtonPopupMember] = useState(false)
    const [formDataAddMember, setFormDataAddMember] = useState({ user_id: '', role: 'member' })
    const [errorPopMember, setErrorPopMember] = useState('')
    const currentUser = JSON.parse(localStorage.getItem('user') || 'null')
    const currentMember = workspaceMembers.find(obj => obj.user?.id === currentUser?.id)
    const canManage = currentMember?.role === 'admin' || currentMember?.role === 'owner'
    const [formDataAddProject, setFormDataAddProject] = useState({
        name: "",
        description: "",
        due_date: "",
        workspace_id: "",
    })

    const toErrorMessage = (value, fallback = 'Something went wrong') => {
        if (typeof value === 'string') return value
        if (Array.isArray(value)) return value.join(', ')
        if (value && typeof value === 'object') {
            if (typeof value.error === 'string') return value.error
            if (typeof value.detail === 'string') return value.detail
            try {
                return JSON.stringify(value)
            } catch {
                return fallback
            }
        }
        return fallback
    }

    useEffect(() => {
        const loadWorkspace = async () => {
            try {
                const [workspaceData, members, projects] = await Promise.all([
                    getWorkspaceById(workspaceid),
                    getWorkspaceMembersByWorkspaceId(workspaceid),
                    getWorkspaceProjectsByWorkspaceID(workspaceid)
                ])
                setWorkspace(Array.isArray(workspaceData) ? (workspaceData[0] || null) : workspaceData)
                setWorkspaceMembers(Array.isArray(members) ? members : [])
                setWorkspaceProjects(Array.isArray(projects) ? projects : [])
            } catch (err) {
                setError(err.message || 'Failed to load workspace')
            } finally {
                setLoading(false)
            }
        }
        loadWorkspace()
    }, [])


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
            } else {
                setErrorPop(typeof data === 'string' ? data : JSON.stringify(data))
            }
        } catch (err) {
            setErrorPop('Network error - is backend running?')
        } finally {
            window.location.reload()
        }
    }

    const handleChangeAddMember = (e) => {
        setFormDataAddMember(prev => ({ ...prev, [e.target.name]: e.target.value }))
    }

    const handleSubmitAddMember = async (e) => {
        e.preventDefault()
        setErrorPopMember('')
        const payload = {
                    workspace_id: Number(workspaceid),
                    user_id: Number(formDataAddMember.user_id),
                    role: formDataAddMember.role
                }
        console.log(payload)
        try {
            const response = await fetch(`/api/workspace_members/`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(payload)
            })
            const data = await response.json()
            console.log(data)
            if (response.ok) {
                setButtonPopupMember(false)
                await getSelfUserCached(true)
            } else {
                setErrorPopMember(toErrorMessage(data, 'Failed to add member'))
            }
        } catch (err) {
            setErrorPopMember(err.message || 'Failed to add member')
        } finally {
            window.location.reload()
        }
    }

     const handleRemoveMember = async (workspaceMemberId) => {
        const confirmed = window.confirm('Remove this user from the workspace?')
        if (!confirmed) return

        setLoading(true)
        setError('')

        try {
            const response = await fetch(`/api/workspace_members/${workspaceMemberId}/`, {
                method: 'DELETE',
                headers: getAuthHeaders(),
            })

            if (response.ok) {
                setWorkspaceMembers((prev) => prev.filter((member) => member.id !== workspaceMemberId))
            } else {
                let message = 'Failed to remove member'
                try {
                    const data = await response.json()
                    message = toErrorMessage(data, message)
                } catch {
                    // Keep fallback message when response has no JSON body.
                }
                setError(message)
            }
        } catch {
            setError('Network error - is backend running?')
        } finally {
            setLoading(false)
            window.location.reload();
        }
    }

    const handleDeleteProject = async (projectId) => {
        const confirmed = window.confirm('Delete this project permanently?')
        if (!confirmed) return

        setLoading(true)
        setError('')

        try {
            const response = await fetch(`/api/project/${projectId}/`, {
                method: 'DELETE',
                headers: getAuthHeaders(),
            })

            if (response.ok) {
                setWorkspaceProjects((prev) => prev.filter((project) => project.id !== projectId)) 
            } else {
                let message = 'Failed to delete project'
                try {
                    const data = await response.json()
                    message = typeof data === 'string' ? data : JSON.stringify(data)
                } catch {
                    // Keep fallback message when response has no JSON body.
                }
                setError(message)
            }
        } catch {
            setError('Network error - is backend running?')
        } finally {
            setLoading(false)
            window.location.reload()
        }
    }

    const handleDelete = async (workspaceId) => {
        const confirmed = window.confirm('Delete this workspace permanently?')
        if (!confirmed) return

        setLoading(true)
        setError('')

        try {
            const response = await fetch(`/api/workspaces/${workspaceId}/`, {
                method: 'DELETE',
                headers: getAuthHeaders(),
            })
            if (response.ok) {
                    navigate('/workspaces/', { replace: true })
            } else {
                let message = 'Failed to delete workspace'
                try {
                    const data = await response.json()
                    message = typeof data === 'string' ? data : JSON.stringify(data)
                } catch {
                    // Keep fallback message when response has no JSON body.
                }
                setError(message)
            }
        } catch {
            setError('Network error - is backend running?')
        } finally {
            setLoading(false)
            window.location.reload()
        }
    }

    useEffect(() => {
        const loadEnterpriseMembers = async () => {
            try {
                const enterprise = await getValueFromLink(currentUser.enterprise)
                const members = await getEnterpriseMembersByEnterpriseId(enterprise.id)
                setEnterpriseMembers(Array.isArray(members) ? members : [])
            } catch {
                // ...
            }
        }
        loadEnterpriseMembers()
    }, [workspace])

    const workspaceMemberUserIds = new Set(workspaceMembers.map(m => m.user?.id))
    const availableUsersToAdd = enterpriseMembers
        .map((member) => member?.user)
        .filter((user) => user && typeof user.id === 'number' && !workspaceMemberUserIds.has(user.id))

return (
    <div>
        <main>
            <button onClick={() => navigate('/home')}>Home</button>
            <button onClick={() => navigate(`/workspaces/${workspace.id}/files`)}>File share</button>
            {canManage && (
                !editMode ? (
                    <button onClick={() => setEditMode(true)}>Edit</button>
                ) : (
                    <>
                        <button onClick={() => handleDelete(workspace?.id)}>Delete</button>
                        <button onClick={() => setEditMode(false)}>Done</button>
                    </>
                )
            )}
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
                                <strong>Workspace owner</strong> {<Link to={`/users/${workspace.owner?.id}`}>{[workspace.owner?.first_name, workspace.owner?.last_name].filter(Boolean).join(' ') || '-'}</Link>}<br></br>
                                <strong>Members: </strong>
                                {editMode && (
                                    <button onClick={() => setButtonPopupMember(true)}>Add</button>
                                )}
                                <br></br>
                                {workspaceMembers.length > 0 ? (
                                    <ul>
                                        {workspaceMembers
                                            .filter((member) => member?.user?.id !== workspace?.owner?.id)
                                            .map((member) => (
                                            <li key={member.id}>
                                                <Link to={`/users/${member.user?.id}`}>{[member.user?.first_name, member.user?.last_name].filter(Boolean).join(' ') || '-'}</Link>
                                                    {canManage && editMode && (
                                                        <button onClick={() => handleRemoveMember(member.id)}>X</button>
                                                    )}
                                            </li>
                                        ))}
                                    </ul>
                                ) : '-'}

                                <strong>Projects: </strong>
                                {editMode && (
                                    <button onClick={() => setButtonPopup(true)}>Add</button>
                                )}<br></br>
                                {workspaceProjects.length > 0 ? (
                                    <ul>
                                        {workspaceProjects.map((project) => (
                                            <li key={project.id}>
                                                <Link to={`/projects/${project.id}`}>{project.name || '-'}</Link>
                                                {editMode && (
                                                    <button onClick={() => handleDeleteProject(project.id)}>X</button>
                                                )}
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