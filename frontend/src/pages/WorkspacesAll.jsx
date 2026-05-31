import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSelfUserCached, getUserContextLists, saveCachedUser, getAuthHeaders } from '../services/api.service'
import { validateName, LIMITS } from '../utils/validation'
import { Popup } from '../components/layout/popup/Popup'
import AppLayout from '../components/layout/app/App_layout'
import Button from '../components/layout/btn/Button'
import FieldError, { inputErrorClass } from '../components/layout/form/FieldError'

function AllWorkspacesPage({ user, onLogout, membershipVersion = 0 }) {
    const [profileUser, setProfileUser] = useState(null)
    const [workspacesList, setWorkspacesList] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [buttonPopup, setButtonPopup] = useState(false)
    const [errorPop, setErrorPop] = useState('')
    const [errorsPop, setErrorsPop] = useState({})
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
                setWorkspacesList(thisUser?.contextLists?.workspaces || [])
            } catch (err) {
                setError(err.message || 'Failed to load self user')
            } finally {
                setLoading(false)
            }
        }
        loadUser()
    }, [membershipVersion])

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
        setErrorsPop({})

        const nameErr = validateName(formDataAddWorkspace.name, 'Workspace name', LIMITS.WORKSPACE_NAME_MAX)
        if (nameErr) { setErrorsPop({ name: [nameErr] }); setLoading(false); return }
    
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
                const refreshed = await getSelfUserCached(true);
                const contextLists = await getUserContextLists(refreshed.id || profileUser?.id)
                const updatedUser = { ...refreshed, contextLists }
                saveCachedUser(updatedUser)
                localStorage.setItem('user', JSON.stringify(updatedUser))
                setProfileUser(updatedUser)
                setWorkspacesList(updatedUser?.contextLists?.workspaces || [])
            } else {
                setErrorPop(typeof data === 'string' ? data : JSON.stringify(data))
            }
        } catch {
            setErrorPop('Network error - is backend running?')
        } finally {
            setLoading(false)
            console.log(formDataAddWorkspace)
            //window.location.reload()
        }
    }

    const canAddWorkspace = (profileUser?.contextLists?.enterprises || []).filter((
        enterprise) => enterprise?.id && enterprise?.role && enterprise?.role !== 'member')

    return (
        <AppLayout user={user} onLogout={onLogout}>
            <div className="flex flex-col gap-8 max-w-auto">

                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold text-white">Your Workspaces</h1>
                    {canAddWorkspace.length > 0 && (
                        <Button variant="outline" action={() => setButtonPopup(true)}>Add workspace</Button>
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
                            {workspacesList.length === 0 ? (
                                <p className="text-gray-600 text-sm">No workspaces yet.</p>
                            ) : (
                                workspacesList.map((obj) => (
                                    <Link
                                        key={obj.id}
                                        to={`/workspaces/${obj.id}`}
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

            <Popup trigger={buttonPopup} setTrigger={setButtonPopup} title="Create Workspace">
                <form onSubmit={handleSubmitAddWorkspace} className="flex flex-col gap-3">
                    {errorPop && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                            {errorPop}
                        </div>
                    )}
                    <input
                        type="text"
                        name="name"
                        placeholder="Workspace name"
                        value={formDataAddWorkspace.name}
                        onChange={handleChangeAddWorkspace}
                        required
                        className={`bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errorsPop, 'name')}`}
                    />
                    <FieldError errors={errorsPop} field="name" />
                    <div className="flex gap-2 mt-2">
                        <Button type="submit" variant="submit">Add</Button>
                    </div>
                </form>
            </Popup>
        </AppLayout>
    )
}

export default AllWorkspacesPage

