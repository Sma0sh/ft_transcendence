import { useNavigate, useParams, Link } from 'react-router-dom'
import { getUserById, getValueFromLink, getAuthHeaders, getSelfUserCached, getFriends, getSelfUser} from '../services/api.service'
import { useState, useEffect } from 'react'
import AppLayout from '../components/layout/app/App_layout'
import Button from '../components/layout/btn/Button'

function UserPage(users, onLogout) {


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
    const navigate = useNavigate()
    const [user, setUser] = useState(null)
    const [userWorkspaces, setUserWorkspaces] = useState([])
    const [userProjects, setUserProjects] = useState([])
    const [userTasks, setUserTasks] = useState([])
    const [areFriends, setAreFriends] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const {userid} = useParams()

    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await getUserById(userid)
                setUser(userData)
                const me = await getSelfUser()
                if (me.id == userid)
                    navigate('/profile', { replace: true })
                const workspaceLinks = Array.isArray(userData?.workspaces) ? userData.workspaces : []
                const projectLinks = Array.isArray(userData?.projects) ? userData.projects : []
                const taskLinks = Array.isArray(userData?.tasks) ? userData.tasks : []
                const [resolvedWorkspaces, resolvedProjects, resolvedTasks] = await Promise.all([
                    Promise.all(workspaceLinks.map((link) => getValueFromLink(link))),
                    Promise.all(projectLinks.map((link) => getValueFromLink(link))),
                    Promise.all(taskLinks.map((link) => getValueFromLink(link))),
                ])

                setUserWorkspaces(resolvedWorkspaces)
                setUserProjects(resolvedProjects)
                setUserTasks(resolvedTasks)

            } catch (err) {
                setError(err.message || 'Failed to load User')
            } finally {
                setLoading(false)
            }
        }
        loadUser()
    }, [userid])

    useEffect(() => {
        const loadFriends = async () => {
            try {
                const friends = await getFriends()
                const friendExists = friends.some((friend) => String(friend?.id) === String(userid))
                setAreFriends(friendExists)
            } catch (err) {
                console.error(err)
            }
        }

        loadFriends()
    }, [userid])


    const addFriend= async (e) => {
        setLoading(true)
        setError('')

        try {
            const response = await fetch('/api/users/addFriend/', {
                method: 'POST',
                headers: {
                    ...getAuthHeaders(),
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    friend_id: Number(userid),
                }),
            })

            let errorMessage = 'Failed to add friend'
            const data = await response.json().catch(() => null)
            errorMessage = data ? toErrorMessage(data, errorMessage) : errorMessage

            if (response.ok) {
                await getSelfUserCached(true)
                setAreFriends(true)
        }} catch (err) {
            setError('Network error - is backend running?')
        } finally {
            setLoading(false)
            //window.location.reload();
        }
    }

    const rmFriend= async (e) => {
        setLoading(true)
        setError('')

        try {
            const response = await fetch('/api/users/rmFriend/', {
                method: 'PUT',
                headers: {
                    ...getAuthHeaders(),
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    friend_id: Number(userid),
                }),
            })

            let errorMessage = 'Failed to remove friend'
            const data = await response.json().catch(() => null)
            errorMessage = data ? toErrorMessage(data, errorMessage) : errorMessage

            if (response.ok) {
                await getSelfUserCached(true)
                setAreFriends(false)
        }} catch (err) {
            setError('Network error - is backend running?')
        } finally {
            setLoading(false)
            //window.location.reload();
        }
    }

  return (
    <AppLayout user={users} onLogout={onLogout}>
        <div className="flex flex-col gap-8 max-w-auto">
            
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold text-white">User Profile</h1>
                {!areFriends && (
                    <Button variant="outline" action={addFriend}>Add Friend</Button>
                )}
                {areFriends && (
                    <Button variant="outline" action={rmFriend}>Remove Friend</Button>
                )}
            </div>

            {loading && <p className="text-gray-500 text-sm">Loading...</p>}
            {error && <p className="text-red-400 text-sm">Error: {error}</p>}

            {!loading && !error && (
                !user ? (
                     <p className="text-gray-500 text-sm">No information about the User.</p>
                ) : (
                    <div className="flex flex-col gap-6">
                        <div className="flex items-center gap-5">

                            <img
                                src={user?.profile_picture || "https://static.vecteezy.com/system/resources/thumbnails/003/337/584/small/default-avatar-photo-placeholder-profile-icon-vector.jpg"}
                                alt="profile"
                                className="w-20 h-20 rounded-full object-cover border-2 border-white/10"
                            />

                            <div>
                                <h2 className="text-white font-medium text-lg">
                                    {[user?.first_name, user?.last_name].filter(Boolean).join(' ') || '-'}
                                </h2>

                                <p className="text-gray-500 text-sm">{user?.email || '-'}</p>
                            </div>
                        </div>
                        {[
                            {
                                label: 'Workspaces',
                                items: userWorkspaces,
                                render: (obj) => ({
                                    id: obj?.workspace?.id,
                                    name: obj?.workspace?.name || '-',
                                    path: `/workspaces/${obj?.workspace?.id}`
                                })
                            },
                            {
                                label: 'Projects',
                                items: userProjects,
                                render: (obj) => ({
                                    id: obj?.project?.id ?? obj?.id,
                                    name: obj?.project?.name ?? obj?.name ?? '-',
                                    path: `/projects/${obj?.project?.id ?? obj?.id}`,
                                })
                            },
                            {
                                label: 'Tasks',
                                items: userTasks,
                                render: (obj) => ({
                                    id: obj?.task?.id ?? obj?.id,
                                    name: obj?.task?.name ?? obj?.name ?? '-',
                                    path: `/tasks/${obj?.task?.id ?? obj?.id}`,
                                    priority: obj?.task?.priority ?? obj?.priority
                                })
                            },
                        ].map((section) => (
                            <div key={section.label}>

                                <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">
                                    {section.label}
                                </h3>

                                <div className="flex flex-col gap-1">
                                    {section.items.length === 0 ? (
                                        <p className="text-gray-600 text-sm">None</p>
                                    ) : (
                                        section.items.map((obj) => {
                                        const item = section.render(obj)
                                        return (
                                            <Link
                                                key={item.id}
                                                to={item.path}
                                                className="flex items-center justify-between text-sm text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-2 rounded-lg transition-colors"
                                            >
                                                <span>{item.name}</span>
                                            </Link>
                                        )
                                        })
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )
            )}
        </div>
    </AppLayout>
  )
}

export default UserPage