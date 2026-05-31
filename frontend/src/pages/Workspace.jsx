import { useNavigate, useParams, Link } from 'react-router-dom'
import { getWorkspaceById, getWorkspaceMembersByWorkspaceId, getWorkspaceProjectsByWorkspaceID, getEnterpriseMembersByEnterpriseId, getAuthHeaders, getSelfUserCached, getUserContextLists, saveCachedUser } from '../services/api.service'
import { useState, useEffect } from 'react'
import { validateName, LIMITS } from '../utils/validation'
import { Popup } from '../components/layout/popup/Popup'
import AppLayout from '../components/layout/app/App_layout'
import Button from '../components/layout/btn/Button'
import FieldError, { inputErrorClass } from '../components/layout/form/FieldError'

function WorkspacePage({ user, onLogout }) {
    const navigate = useNavigate()
    const [workspace, setWorkspace] = useState(null)
    const [workspaceMembers, setWorkspaceMembers] = useState([])
    const [enterpriseMembers, setEnterpriseMembers] = useState([])
    const [workspaceProjects, setWorkspaceProjects] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const { workspaceid } = useParams()
    const [buttonPopup, setButtonPopup] = useState(false)
    const [editMode, setEditMode] = useState(false)
    const [errorPop, setErrorPop] = useState('')
    const [errorsPop, setErrorsPop] = useState({})
    const [buttonPopupMember, setButtonPopupMember] = useState(false)
    const [formDataAddMember, setFormDataAddMember] = useState({ user_id: '', role: 'member' })
    const [pendingRoles, setPendingRoles] = useState({})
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
        setErrorsPop({})

        const nameErr = validateName(formDataAddProject.name, 'Project name', LIMITS.PROJECT_NAME_MAX)
        if (nameErr) { setErrorsPop({ name: [nameErr] }); return }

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
                setWorkspaceProjects(prev => [...prev, data.project])
                // Refresh contextLists cache so All Projects page stays in sync
                const refreshed = await getSelfUserCached(true)
                const contextLists = await getUserContextLists(refreshed.id)
                const updatedUser = { ...refreshed, contextLists }
                saveCachedUser(updatedUser)
                localStorage.setItem('user', JSON.stringify(updatedUser))
            } else {
                setErrorPop(typeof data === 'string' ? data : JSON.stringify(data))
            }
        } catch {
            setErrorPop('Network error - is backend running?')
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
        try {
            const response = await fetch(`/api/workspace_members/`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(payload)
            })
            const data = await response.json()
            if (response.ok) {
                setButtonPopupMember(false)
                const members = await getWorkspaceMembersByWorkspaceId(workspaceid)
                setWorkspaceMembers(Array.isArray(members) ? members : [])
            } else {
                setErrorPopMember(toErrorMessage(data, 'Failed to add member'))
            }
        } catch {
            setErrorPopMember('Failed to add member')
        }
    }

    const handleRoleChange = (memberId, newRole) => {
        setPendingRoles(prev => ({ ...prev, [memberId]: newRole }))
    }

    const handleRoleSave = async (memberId) => {
        const newRole = pendingRoles[memberId]
        if (!newRole) return
        try {
            const response = await fetch(`/api/workspace_members/${memberId}/`, {
                method: 'PATCH',
                headers: getAuthHeaders(),
                body: JSON.stringify({ role: newRole })
            })
            if (response.ok) {
                setWorkspaceMembers(prev =>
                    prev.map(m => m.id === memberId ? { ...m, role: newRole } : m)
                )
                setPendingRoles(prev => { const n = { ...prev }; delete n[memberId]; return n })
            }
        } catch { /* silent */ }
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
        const loadEnterpriseMembers = async () => {
            try {
                if (!workspace?.enterprise) return

                const enterpriseId = String(workspace.enterprise)
                    .split('/')
                    .filter(Boolean)
                    .pop()

                const members = await getEnterpriseMembersByEnterpriseId(enterpriseId)

                setEnterpriseMembers(Array.isArray(members) ? members : [])
            } catch (err) {
                console.error(err)
            }
        }
        loadEnterpriseMembers()
    }, [workspace])

    const workspaceMemberUserIds = new Set(workspaceMembers.map(m => m.user?.id))
    const availableUsersToAdd = enterpriseMembers
        .map((member) => member?.user)
        .filter((user) => user && typeof user.id === 'number' && !workspaceMemberUserIds.has(user.id))

    return (
        <AppLayout user={user} onLogout={onLogout}>
            <div className="flex flex-col gap-8 max-w-auto">

                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                        {error}
                    </div>
                )}

                {!loading && !error && workspace && (
                    <>
                        <div className="flex items-center justify-between">
                            <h1 className="text-2xl font-semibold text-white">{workspace.name}</h1>
                            <div className="flex gap-2">
                                <Button variant="outline" action={() => navigate(`/workspaces/${workspace.id}/files`)}>Files</Button>
                                {canManage && (
                                    !editMode ? (
                                        <Button variant="outline" action={() => setEditMode(true)}>Edit</Button>
                                    ) : (
                                        <>
                                            <Button variant="outline" action={() => handleDelete(workspace.id)}>Delete</Button>
                                            <Button variant="outline" action={() => setEditMode(false)}>Done</Button>
                                        </>
                                    )
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col gap-1">
                            <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Owner</span>
                            <Link
                                to={`/users/${workspace.owner?.id}`}
                                className="text-sm text-gray-300 hover:text-white transition-colors"
                            >
                                {[workspace.owner?.first_name, workspace.owner?.last_name].filter(Boolean).join(' ') || '-'}
                            </Link>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Members</h3>
                                {canManage && editMode && (
                                    <Button variant="outline" action={() => setButtonPopupMember(true)}>Add</Button>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                {workspaceMembers.filter(m => m.user?.id !== workspace.owner?.id).length === 0 ? (
                                    <p className="text-gray-600 text-sm">No members</p>
                                ) : (
                                    workspaceMembers
                                        .filter(m => m.user?.id !== workspace.owner?.id)
                                        .map(member => {
                                            const isSelf = member.user?.id === currentUser?.id
                                            return (
                                                <div key={member.id} className="flex items-center justify-between text-sm text-gray-300 bg-white/5 px-3 py-2 rounded-lg">
                                                    <Link to={isSelf ? '/profile' : `/users/${member.user?.id}`} className="hover:text-white transition-colors">
                                                        {[member.user?.first_name, member.user?.last_name].filter(Boolean).join(' ') || '-'}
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
                                <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Projects</h3>
                                {editMode && (
                                    <Button variant="outline" action={() => setButtonPopup(true)}>Add</Button>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                {workspaceProjects.length === 0 ? (
                                    <p className="text-gray-600 text-sm">No projects</p>
                                ) : (
                                    workspaceProjects.map(project => (
                                        <div key={project.id} className="flex items-center justify-between text-sm text-gray-300 bg-white/5 px-3 py-2 rounded-lg">
                                            <Link to={`/projects/${project.id}`} className="hover:text-white transition-colors">
                                                {project.name || '-'}
                                            </Link>
                                            {editMode && (
                                                <Button variant="inline" action={() => handleDeleteProject(project.id)}>Remove</Button>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>

            <Popup trigger={buttonPopup} setTrigger={setButtonPopup} title="Create Project">
                <form onSubmit={handleSubmitAddProject} className="flex flex-col gap-3">
                    {errorPop && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                            {errorPop}
                        </div>
                    )}
                    <input
                        type="text"
                        name="name"
                        placeholder="Project name"
                        value={formDataAddProject.name}
                        onChange={handleChangeAddProject}
                        required
                        className={`bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errorsPop, 'name')}`}
                    />
                    <FieldError errors={errorsPop} field="name" />
                    <textarea
                        name="description"
                        placeholder="Description"
                        value={formDataAddProject.description}
                        onChange={handleChangeAddProject}
                        required
                        rows={3}
                        className="bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors resize-none"
                    />
                    <input
                        type="date"
                        name="due_date"
                        value={formDataAddProject.due_date}
                        onChange={handleChangeAddProject}
                        required
                        className="bg-white/5 border border-white/10 text-white px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors"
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
                        className="bg-white/5 border border-white/10 text-white px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors"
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

export default WorkspacePage
