import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSelfUserCached, getUserContextLists, saveCachedUser, getAuthHeaders } from '../services/api.service'
import { validateName, LIMITS } from '../utils/validation'
import { Popup } from '../components/layout/popup/Popup'
import AppLayout from '../components/layout/app/App_layout'
import Button from '../components/layout/btn/Button'
import FieldError, { inputErrorClass } from '../components/layout/form/FieldError'

function AllProjectsPage({ user, onLogout, membershipVersion = 0 }) {
    const [profileUser, setProfileUser] = useState(null)
    const [projectsList, setProjectsList] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [buttonPopup, setButtonPopup] = useState(false)
    const [errorPop, setErrorPop] = useState('')
    const [errorsPop, setErrorsPop] = useState({})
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
        setErrorsPop({})

        const nameErr = validateName(formDataAddProject.name, 'Project name', LIMITS.PROJECT_NAME_MAX)
        if (nameErr) { setErrorsPop({ name: [nameErr] }); setLoading(false); return }
    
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

            if (response.ok) {
                setButtonPopup(false)
                const refreshed = await getSelfUserCached(true)
                const contextLists = await getUserContextLists(refreshed.id || profileUser?.id)
                const updatedUser = { ...refreshed, contextLists }
                saveCachedUser(updatedUser)
                localStorage.setItem('user', JSON.stringify(updatedUser))
                setProfileUser(updatedUser)
                setProjectsList(updatedUser?.contextLists?.projects || [])
            } else {
                setErrorPop(typeof data === 'string' ? data : JSON.stringify(data))
            }
        } catch {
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
                setProjectsList(thisUser?.contextLists?.projects || [])
            } catch (err) {
                setError(err.message || 'Failed to load self user')
            } finally {
                setLoading(false)
            }
        }
        loadUser()
    }, [membershipVersion])

    const adminWorkspaces = (profileUser?.contextLists?.workspaces || []).filter(
        (workspace) => workspace?.id && workspace?.role && workspace.role !== 'member'
    )
    const canAddProject = adminWorkspaces.length > 0

    return (
        <AppLayout user={user} onLogout={onLogout}>
            <div className="flex flex-col gap-8 max-w-auto">

                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold text-white">Your Projects</h1>
                    {canAddProject && (
                        <Button variant="outline" action={() => setButtonPopup(true)}>Add project</Button>
                    )}
                </div>

                {loading && <p className="text-gray-500 text-sm">Loading...</p>}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                        {error}
                    </div>
                )}

                {!loading && !error && (
                    !profileUser ? (
                        <p className="text-gray-500 text-sm">No information about user.</p>
                    ) : (
                        <div className="flex flex-col gap-2">
                            {projectsList.length === 0 ? (
                                <p className="text-gray-600 text-sm">No projects yet.</p>
                            ) : (
                                projectsList.map((obj) => (
                                    <Link
                                        key={obj.id}
                                        to={`/projects/${obj.id}`}
                                        className="flex items-center text-sm text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-2 rounded-lg transition-colors"
                                    >
                                        {obj.name}
                                    </Link>
                                ))
                            )}
                        </div>
                    )
                )}
            </div>

            <Popup trigger={buttonPopup} setTrigger={setButtonPopup} title="Create Project">
                <form onSubmit={handleSubmitAddProject} className="flex flex-col gap-3">
                    {errorPop && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                            {errorPop}
                        </div>
                    )}
                    <select
                        name="workspace_id"
                        value={formDataAddProject.workspace_id}
                        onChange={handleChangeAddProject}
                        required
                        className="bg-white/5 border border-white/10 text-white px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors"
                    >
                        <option value="" className="bg-[#0f1623]">Select workspace</option>
                        {adminWorkspaces.map((workspace) => (
                            <option key={workspace.id} value={workspace.id} className="bg-[#0f1623]">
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
                        className={`bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errorsPop, 'name')}`}
                    />
                    <FieldError errors={errorsPop} field="name" />
                    <textarea
                        name="description"
                        placeholder="Project description"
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
        </AppLayout>
    )
}

export default AllProjectsPage

