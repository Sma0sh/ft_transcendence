import { useNavigate, useParams, Link } from 'react-router-dom'
import { getProjectById, getProjectMembersByProjectId, getProjectTasksByProjectID, getSelfUserCached, getWorkspaceMembersByWorkspaceId, getAuthHeaders } from '../services/api.service'
import { useState, useEffect } from 'react'
import { validateName, validateDueDate, todayISO, LIMITS } from '../utils/validation'
import DateInput from '../components/layout/form/DateInput'
import { Popup } from '../components/layout/popup/Popup'
import AppLayout from '../components/layout/app/App_layout'
import Button from '../components/layout/btn/Button'
import Priority from '../components/layout/priority/Priority'
import FieldError, { inputErrorClass } from '../components/layout/form/FieldError'

function ProjectPage({ user, onLogout }) {
    const navigate = useNavigate()
    const [project, setProject] = useState(null)
    const [projectMembers, setProjectMembers] = useState([])
    const [workspaceMembers, setWorkspaceMembers] = useState([])
    const [projectTasks, setProjectTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const { projectid } = useParams()
    const [buttonPopup, setButtonPopup] = useState(false)
    const [buttonPopupMember, setButtonPopupMember] = useState(false)
    const [editMode, setEditMode] = useState(false)
    const [errorPop, setErrorPop] = useState('')
    const [errorsPop, setErrorsPop] = useState({})
    const [errorPopMember, setErrorPopMember] = useState('')
    const currentUser = JSON.parse(localStorage.getItem('user') || 'null')
    const currentMember = projectMembers.find(obj => obj.user?.id === currentUser?.id)
    const canManage = currentMember?.role === 'admin'
    const [pendingRoles, setPendingRoles] = useState({})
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
            const data = await getSelfUserCached()
            setFormDataAddTask((prev) => ({ ...prev, email: data.email }))
        }
        loadUser()
    }, [])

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
        setErrorsPop({})

        const nameErr = validateName(formDataAddTask.name, 'Task name', LIMITS.TASK_NAME_MAX)
        if (nameErr) { setErrorsPop({ name: [nameErr] }); setLoading(false); return }

        const dueDateErr = validateDueDate(formDataAddTask.dueDate)
        if (dueDateErr) { setErrorPop(dueDateErr); setLoading(false); return }

        try {
            const payload = { ...formDataAddTask, priority: Number(formDataAddTask.priority) }
            const response = await fetch('/api/taskCreate/', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(payload)
            })
            const data = await response.json()
            if (response.ok) {
                setButtonPopup(false)
                const tasks = await getProjectTasksByProjectID(projectid)
                setProjectTasks(Array.isArray(tasks) ? tasks : [])
            } else {
                setErrorPop(toErrorMessage(data, 'Failed to create task'))
            }
        } catch {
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
            if (response.ok) {
                setButtonPopupMember(false)
                const members = await getProjectMembersByProjectId(projectid)
                setProjectMembers(Array.isArray(members) ? members : [])
            } else {
                setErrorPopMember(toErrorMessage(data, 'Failed to add member'))
            }
        } catch {
            setErrorPopMember('Network error - is backend running?')
        } finally {
            setLoading(false)
        }
    }

    const handleRoleChange = (memberId, newRole) => {
        setPendingRoles(prev => ({ ...prev, [memberId]: newRole }))
    }

    const handleRoleSave = async (memberId) => {
        const newRole = pendingRoles[memberId]
        if (!newRole) return
        try {
            const response = await fetch(`/api/project_members/${memberId}/`, {
                method: 'PATCH',
                headers: getAuthHeaders(),
                body: JSON.stringify({ role: newRole })
            })
            if (response.ok) {
                setProjectMembers(prev =>
                    prev.map(m => m.id === memberId ? { ...m, role: newRole } : m)
                )
                setPendingRoles(prev => { const n = { ...prev }; delete n[memberId]; return n })
            }
        } catch { /* silent */ }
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
                    // Keep fallback message when the error payload is not valid JSON.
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
                    // Keep fallback message when the error payload is not valid JSON.
                }
                setError(message)
            }
        } catch {
            setError('Network error - is backend running?')
        } finally {
            setLoading(false)
        }
    }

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
                    // Keep fallback message when the error payload is not valid JSON.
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
            const projectData = await getProjectById(projectid)
            const projectToSet = Array.isArray(projectData)
                ? (projectData[0] || null)
                : projectData

            if (!projectToSet) {
                navigate('/404', { replace: true })
                return
            }
            if (projectToSet.created_at) {
                projectToSet.created_at =
                    projectToSet.created_at.split('T')[0]
            }
            if (projectToSet.due_date) {
                projectToSet.due_date =
                    projectToSet.due_date.split('T')[0]
            }
            setProject(projectToSet)
            const [members, tasks] = await Promise.all([
                getProjectMembersByProjectId(projectid),
                getProjectTasksByProjectID(projectid)
            ])
            setProjectMembers(Array.isArray(members) ? members : [])
            setProjectTasks(Array.isArray(tasks) ? tasks : [])
        } catch (err) {
            const status =
                err?.status ||
                Number(err?.message?.match?.(/(\d{3})/)?.[1])
            if (status === 404) {
                navigate('/404', { replace: true })
                return
            }
            setError(err.message || 'Failed to load Project')
        } finally {
            setLoading(false)
        }
    }
    loadProject()
}, [projectid, navigate])

    useEffect(() => {
        if (!project?.workspace?.id) return
        const loadWorkspaceMembers = async () => {
            try {
                const members = await getWorkspaceMembersByWorkspaceId(project.workspace.id)
                setWorkspaceMembers(Array.isArray(members) ? members : [])
            } catch {
                // Ignore member refresh failures and keep the current list.
            }
        }
        loadWorkspaceMembers()
    }, [project])

    const projectMemberUserIds = new Set(
        projectMembers.map((member) => member?.user?.id).filter((id) => typeof id === 'number')
    )
    const availableUsersToAdd = workspaceMembers
        .map((member) => member?.user)
        .filter((user) => user && typeof user.id === 'number' && !projectMemberUserIds.has(user.id))

    return (
        <AppLayout user={user} onLogout={onLogout}>
            <div className="flex flex-col gap-8 max-w-auto">

                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                        {error}
                    </div>
                )}

                {!loading && !error && project && (
                    <>
                        <div className="flex items-center justify-between">
                            <h1 className="text-2xl font-semibold text-white">{project.name}</h1>
                            <div className="flex gap-2">
                                {canManage && (
                                    !editMode ? (
                                        <Button variant="outline" action={() => setEditMode(true)}>Edit</Button>
                                    ) : (
                                        <>
                                            <Button variant="outline" action={() => handleDelete(project.id)}>Delete</Button>
                                            <Button variant="outline" action={() => setEditMode(false)}>Done</Button>
                                        </>
                                    )
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <div className="flex gap-6 text-sm">
                                <span className="text-gray-400">
                                    Workspace: <Link to={`/workspaces/${project.workspace?.id}`} className="text-gray-300 hover:text-white transition-colors">{project.workspace?.name || '-'}</Link>
                                </span>
                                <span className="text-gray-400">
                                    Owner: <Link to={`/users/${project.owner?.id}`} className="text-gray-300 hover:text-white transition-colors">{[project.owner?.first_name, project.owner?.last_name].filter(Boolean).join(' ') || '-'}</Link>
                                </span>
                            </div>
                            <div className="flex gap-6 text-sm text-gray-400">
                                <span>Created: {project.created_at || '-'}</span>
                                <span>Due: {project.due_date || 'to be defined'}</span>
                            </div>
                            {project.description && (
                                <p className="text-sm text-gray-400 whitespace-pre-wrap break-words">{project.description}</p>
                            )}
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Members</h3>
                                {editMode && (
                                    <Button variant="outline" action={() => setButtonPopupMember(true)}>Add</Button>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                {projectMembers.filter(m => m.user?.id !== project.owner?.id).length === 0 ? (
                                    <p className="text-gray-600 text-sm">No members</p>
                                ) : (
                                    projectMembers
                                        .filter(m => m.user?.id !== project.owner?.id)
                                        .map(member => {
                                            const isSelf = member.user?.id === currentUser?.id
                                            return (
                                                <div key={member.id} className="flex items-center justify-between text-sm text-gray-300 bg-white/5 px-3 py-2 rounded-lg">
                                                    <Link to={isSelf ? '/profile' : `/users/${member.user?.id}`} className="hover:text-white transition-colors">
                                                        {[member.user?.first_name, member.user?.last_name].filter(Boolean).join(' ') || member.user?.email || '-'}
                                                    </Link>
                                                    <div className="flex items-center gap-2">
                                                        {canManage && !isSelf ? (
                                                            <>
                                                                <select
                                                                    value={pendingRoles[member.id] ?? member.role}
                                                                    onChange={(e) => handleRoleChange(member.id, e.target.value)}
                                                                    className="bg-slate-800 border border-slate-600 text-gray-300 text-xs rounded px-2 py-1 focus:outline-none focus:border-blue-500"
                                                                >
                                                                    <option value="admin">Admin</option>
                                                                    <option value="member">Member</option>
                                                                </select>
                                                                {pendingRoles[member.id] !== undefined && (
                                                                    <Button variant="inline" action={() => handleRoleSave(member.id)}>Save</Button>
                                                                )}
                                                                {editMode && (
                                                                    <Button variant="inline" action={() => handleRemoveMember(member.id)}>Remove</Button>
                                                                )}
                                                            </>
                                                        ) : (
                                                            <span className={`text-xs capitalize px-2 py-1 rounded ${member.role === 'admin' ? 'text-blue-400 bg-blue-500/10' : 'text-gray-500 bg-white/5'}`}>
                                                                {member.role}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            )
                                        })
                                )}
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Tasks</h3>
                                <Button variant="outline" action={() => setButtonPopup(true)}>Add</Button>
                            </div>
                            <div className="flex flex-col gap-1">
                                {projectTasks.length === 0 ? (
                                    <p className="text-gray-600 text-sm">No tasks</p>
                                ) : (
                                    projectTasks.map(task => (
                                        <div key={task.id} className="flex items-center justify-between text-sm text-gray-300 bg-white/5 px-3 py-2 rounded-lg">
                                            <Link to={`/tasks/${task.id}`} className="hover:text-white transition-colors">
                                                {task.name || 'Unnamed task'}
                                            </Link>
                                            <div className="flex items-center gap-3">
                                                <Priority priority={task.priority} />
                                                {editMode && (
                                                    <Button variant="inline" action={() => handleDeleteTask(task.id)}>Remove</Button>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>

            <Popup trigger={buttonPopup} setTrigger={setButtonPopup} title="Create Task">
                <form onSubmit={handleSubmitAddTask} className="flex flex-col gap-3">
                    {errorPop && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                            {errorPop}
                        </div>
                    )}
                    <input
                        type="text"
                        name="name"
                        placeholder="Task name"
                        value={formDataAddTask.name}
                        onChange={handleChangeAddTask}
                        required
                        className={`form-field ${inputErrorClass(errorsPop, 'name')}`}
                    />
                    <FieldError errors={errorsPop} field="name" />
                    <textarea
                        name="description"
                        placeholder="Description"
                        value={formDataAddTask.description}
                        onChange={handleChangeAddTask}
                        required
                        rows={3}
                        className="form-field resize-none"
                    />
                    <select
                        name="priority"
                        value={formDataAddTask.priority}
                        onChange={handleChangeAddTask}
                        required
                        className="form-field"
                    >
                        <option value="0" className="bg-[#0f1623]">Select priority</option>
                        <option value="1" className="bg-[#0f1623]">High</option>
                        <option value="2" className="bg-[#0f1623]">Medium</option>
                        <option value="3" className="bg-[#0f1623]">Low</option>
                    </select>
                    <DateInput
                        name="dueDate"
                        min={todayISO()}
                        value={formDataAddTask.dueDate}
                        onChange={handleChangeAddTask}
                        required
                        className="form-field"
                    />
                    <div className="flex gap-2 mt-2">
                        <Button type="submit" variant="submit">Add</Button>
                    </div>
                </form>
            </Popup>

            <Popup trigger={buttonPopupMember} setTrigger={setButtonPopupMember} title="Add Member">
                <form onSubmit={handleSubmitAddMember} className="flex flex-col gap-3">
                    {errorPopMember && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                            {errorPopMember}
                        </div>
                    )}
                    <select
                        name="user_id"
                        value={formDataAddMember.user_id}
                        onChange={handleChangeAddMember}
                        required
                        className="form-field"
                    >
                        <option value="" className="bg-[#0f1623]">Select user</option>
                        {availableUsersToAdd.map(u => (
                            <option key={u.id} value={u.id} className="bg-[#0f1623]">
                                {[u.first_name, u.last_name].filter(Boolean).join(' ') || u.email || `User ${u.id}`}
                            </option>
                        ))}
                    </select>
                    <div className="flex gap-2 mt-2">
                        <Button type="submit" variant="submit" disabled={availableUsersToAdd.length === 0}>Add</Button>
                    </div>
                </form>
            </Popup>
        </AppLayout>
    )
}

export default ProjectPage
