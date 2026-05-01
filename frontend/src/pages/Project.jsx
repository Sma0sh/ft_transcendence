import { useNavigate, useParams, Link } from 'react-router-dom'
import { getProjectById, getProjectMembersByProjectId, getProjectTasksByProjectID, getSelfUserCached, getWorkspaceMembersByWorkspaceId, getAuthHeaders } from '../services/api.service'
import { useState, useEffect } from 'react'
import { Popup } from '../components/layout/popup/Popup'

function ProjectPage() {
    const navigate = useNavigate()
    const [project, setProject] = useState(null)
    const [projectMembers, setProjectMembers] = useState([])
    const [workspaceMembers, setWorkspaceMembers] = useState([])
    const [projectTasks, setProjectTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const { projectid } = useParams()
    const [isEditMode, setIsEditMode] = useState(false)
    const [buttonPopup, setButtonPopup] = useState(false)
    const [buttonPopupMember, setButtonPopupMember] = useState(false)
    const [buttonEdit, setButtonEdit] = useState(false)
    const [buttonDelete, setButtonDelete] = useState(false)
    const [editMode, setEditMode] = useState(false)
    const [errorPop, setErrorPop] = useState('')
    const [errorPopMember, setErrorPopMember] = useState('')
    const currentUser = JSON.parse(localStorage.getItem('user') || 'null')
    const currentMember = projectMembers.find(obj => obj.user?.id === currentUser?.id)
    const canManage = currentMember?.role === 'admin'
    const [formDataAddTask, setFormDataAddTask] = useState({
        email: "",
        name: "",
        description: "",
        priority: 0,
        dueDate: "",
        project_id: projectid,
    })
    const [formDataAddMember, setFormDataAddMember] = useState({
        user_id: "",
        role: "member",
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
        const loadUser = async () => {
            const data = await getSelfUserCached();
            setFormDataAddTask((prev) => ({
                ...prev,
                email: data.email,
            }));
        };
        loadUser();
    }, []);

    const handleChangeAddMember = (e) => {
        setFormDataAddMember(prev => ({ ...prev, [e.target.name]: e.target.value }))
    }
    const handleChangeAddTask = (e) => {
        setFormDataAddTask(prev => ({ ...prev, [e.target.name]: e.target.value }))
    }

    const handleSubmitAddTask = async (e) => {
        e.preventDefault()
        setLoading(true)
        setErrorPop('')
    
        try {
            const payload = {
                ...formDataAddTask,
                priority: Number(formDataAddTask.priority),
            }
            console.log(payload)
            const response = await fetch('/api/taskCreate/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload)
            })
            const data = await response.json()
            console.log(data);

            if (response.ok) {
                setButtonPopup(false);
                await getSelfUserCached(true);
                window.location.reload();
            } else {
                setErrorPop(toErrorMessage(data, 'Failed to create task'))
            }
        } catch (err) {
            setErrorPop('Network error - is backend running?')
        } finally {
            setLoading(false)
        }
    }

    const handleSubmitAddMember = async (e) => {
        e.preventDefault()
        setLoading(true)
        setErrorPopMember('')

        try {
            const response = await fetch('/api/project_members/', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    user_id: Number(formDataAddMember.user_id),
                    project_id: Number(projectid),
                    role: formDataAddMember.role,
                })
            })

            const data = await response.json()
            console.log(data)

            if (response.ok) {
                setButtonPopupMember(false)
                await getSelfUserCached(true)
                window.location.reload()
            } else {
                setErrorPopMember(toErrorMessage(data, 'Failed to add member'))
            }
        } catch (err) {
            setErrorPopMember('Network error - is backend running?')
        } finally {
            setLoading(false)
        }
    }

    const handleRemoveMember = async (projectMemberId) => {
        const confirmed = window.confirm('Remove this user from the project?')
        if (!confirmed) return

        setLoading(true)
        setError('')

        try {
            const response = await fetch(`/api/project_members/${projectMemberId}/`, {
                method: 'DELETE',
                headers: getAuthHeaders(),
            })

            if (response.ok) {
                setProjectMembers((prev) => prev.filter((member) => member.id !== projectMemberId))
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
        }
    }

    const handleDeleteTask = async (taskId) => {
        const confirmed = window.confirm('Delete this task permanently?')
        if (!confirmed) return

        setLoading(true)
        setError('')

        try {
            const response = await fetch(`/api/tasks/${taskId}/`, {
                method: 'DELETE',
                headers: getAuthHeaders(),
            })

            if (response.ok) {
                setProjectTasks((prev) => prev.filter((task) => task.id !== taskId))
            } else {
                let message = 'Failed to delete task'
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
        }
    }

    useEffect(() => {
        const loadProject = async () => {
            try {
                const [projectData, projectMembers, projectTasks] = await Promise.all([
                    getProjectById(projectid),
                    getProjectMembersByProjectId(projectid),
                    getProjectTasksByProjectID(projectid)
                ])
                setProject(Array.isArray(projectData) ? (projectData[0] || null) : projectData)
                setProjectMembers(Array.isArray(projectMembers) ? projectMembers : [])
                setProjectTasks(Array.isArray(projectTasks) ? projectTasks : [])
            } catch (err) {
                setError(err.message || 'Failed to load Project')
            } finally {
                setLoading(false)
            }
        }
        loadProject()
    }, [])

    useEffect(() => {
        if (!project?.workspace?.id) return
        const loadWorkspaceMembers = async () => {
            try {
                const members = await getWorkspaceMembersByWorkspaceId(project.workspace.id)
                setWorkspaceMembers(Array.isArray(members) ? members : [])
            } catch {
                // ...
            }
        }
        loadWorkspaceMembers()
    }, [project])

    const projectMemberUserIds = new Set(
        projectMembers
            .map((member) => member?.user?.id)
            .filter((id) => typeof id === 'number')
    )

    const availableUsersToAdd = workspaceMembers
        .map((member) => member?.user)
        .filter((user) => user && typeof user.id === 'number' && !projectMemberUserIds.has(user.id))

    const handleDelete = async (projectId) => {
        const confirmed = window.confirm('Delete this project permanently?')
        if (!confirmed) return

        setLoading(true)
        setError('')

        try {
            const response = await fetch(`/api/projects/${projectId}/`, {
                method: 'DELETE',
                headers: getAuthHeaders(),
            })
            if (response.ok) {
                    navigate('/projects/', { replace: true })
            } else {
                let message = 'Failed to delete project'
                try {
                    const data = await response.json()
                    message = typeof data === 'string' ? data : JSON.stringify(data)
                } catch {
                    // ...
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

  return (
    <div>
        <main>
        <button onClick={() => navigate('/home')}>Home</button>
            {canManage && (
                !editMode ? (
                    <button onClick={() => setEditMode(true)}>Edit</button>
                ) : (
                    <>
                        <button onClick={() => handleDelete(project?.id)}>Delete</button>
                        <button onClick={() => setEditMode(false)}>Done</button>
                    </>
                )
            )}
        {loading && <p>Loading...</p>}
            {error && <p style={{ color: 'red' }}>Error: {error}</p>}
            {!loading && !error && (
                !project ? (
                    <p>No information about the Project.</p>
                ) : (
                    <>
                        <h1><strong>Project: </strong> {project.name || '-'}</h1>
                        <ul>
                            <li><strong>Project id:</strong> {project.id || '-'}</li>
                            <li><strong>Workspace:</strong> <Link to={`/workspaces/${project.workspace?.id}`}>{project.workspace?.name || '-'}</Link></li>
                            <li><strong>Created by:</strong> <Link to={`/users/${project.owner?.id}`}>{[project.owner?.first_name, project.owner?.last_name].filter(Boolean).join(' ') || '-'}</Link></li>
                            <li><strong>Created at:</strong> {project.created_at || '-'} . <strong>Due date:</strong> {project.due_date || 'to be defined'}</li>
                            <li>
                                <strong>Project members:</strong>
                                {editMode && (
                                    <button onClick={() => setButtonPopupMember(true)}>Add</button>
                                )}
                                <br></br>
                                {projectMembers.length > 0 ? (
                                    <ul>
                                        {projectMembers
                                            .filter((member) => member?.user?.id !== project?.owner?.id)
                                            .map((member) => (
                                                <li key={member.id}>
                                                    <Link to={`/users/${member.user?.id}`}>{[member.user?.first_name, member.user?.last_name].filter(Boolean).join(' ') || member.user?.email || 'No visible member'}</Link>
                                                    {editMode && (
                                                        <button onClick={() => handleRemoveMember(member.id)}>X</button>
                                                    )}
                                                </li>
                                            ))}
                                    </ul>
                                ) : 'No visible members'}
                            </li>
                            <li>
                                <strong>Project tasks: </strong>
                                <button onClick={() => setButtonPopup(true)}>Add</button>
                                <br></br>
                                {projectTasks.length > 0 ? (
                                    <ul>
                                        {projectTasks.map((obj) => (
                                            <li key={obj.id}>
                                                <Link to={`/tasks/${obj.id}`}>{[obj.name] || 'Nameless tasks'}</Link>
                                                {editMode && (
                                                    <button onClick={() => handleDeleteTask(obj.id)}>X</button>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                ) : 'No visible tasks'}
                            </li>
                            <li> Project description: {project.description || 'No visible description'}</li>
                        </ul>
                    </>
      ))}
      </main>
        <Popup trigger={buttonPopup} setTrigger={setButtonPopup}>
            <h3>Create Task</h3>
            <form onSubmit={handleSubmitAddTask}>
            {errorPop && <div className="error">{errorPop}</div>}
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
                <select
                    name="priority"
                    value={formDataAddTask.priority}
                    onChange={handleChangeAddTask}
                    required
                >
                    <option value="0">Select priority</option>
                    <option value="1">High</option>
                    <option value="2">Medium</option>
                    <option value="3">Low</option>
                </select>
                <input
                    type="date"
                    name="dueDate"
                    value={formDataAddTask.dueDate}
                    onChange={handleChangeAddTask}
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

export default ProjectPage