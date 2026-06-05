import { useNavigate, useParams, Link } from 'react-router-dom'
import { getUserById, getAuthHeaders, getSelfUserCached, getFriends, getSelfUser, getProjectTasksByProjectID} from '../services/api.service'
import { useState, useEffect } from 'react'
import AppLayout from '../components/layout/app/App_layout'
import Button from '../components/layout/btn/Button'
import Priority from '../components/layout/priority/Priority'

function UserPage({ users, onLogout }) {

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
    const [error, setError] = useState('')
    const {userid} = useParams()

    const getIdFromUrl = (value) => {
        if (typeof value === "string") {
            return value.split("/").filter(Boolean).pop();
        }

        if (typeof value === "number") {
            return String(value);
        }

        if (value && typeof value === "object") {
            return String(value.id ?? value.user ?? "");
        }

        return null;
    }

    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await getUserById(userid)
                if (!userData) {
                    navigate('/404', { replace: true })
                    return
                }
                setUser(userData)
                const me = await getSelfUser()
                    
                if (me.id == userid)
                    navigate('/profile', { replace: true })

                const headers = getAuthHeaders();

                const [wsRes, prRes] = await Promise.all([
                    fetch(`/api/workspaces/?user=${me.id}`, { headers }),
                    fetch(`/api/projects/?user=${me.id}`, { headers }),
                ])

                const [wsData, prData] = await Promise.all([
                    wsRes.ok ? wsRes.json() : [],
                    prRes.ok ? prRes.json() : [],
                ])

                const otherUserWorkspaceIds = (userData?.workspaces ?? []).map(getIdFromUrl)
                const otherUserProjectIds = (userData?.projects ?? []).map(getIdFromUrl)

                const meWorkspaceIds = (me?.workspaces ?? []).map(getIdFromUrl)
                const meProjectIds = (me?.projects ?? []).map(getIdFromUrl)

                const sharedWorkspaces = wsData.filter((ws) =>
                    ws.workspace_members?.some((memberUrl) =>
                        meWorkspaceIds.includes(getIdFromUrl(memberUrl))
                    )
                    &&
                    ws.workspace_members?.some((memberUrl) =>
                        otherUserWorkspaceIds.includes(getIdFromUrl(memberUrl))
                    )
                )

                const sharedProjects = prData.filter((pr) =>
                    pr.project_members?.some((memberUrl) =>
                        meProjectIds.includes(getIdFromUrl(memberUrl))
                    )
                    &&
                    pr.project_members?.some((memberUrl) =>
                        otherUserProjectIds.includes(getIdFromUrl(memberUrl))
                    )
                )

                setUserWorkspaces(sharedWorkspaces)
                setUserProjects(sharedProjects)

                const tasksPerProject = await Promise.all(
                    (sharedProjects ?? []).map(p => getProjectTasksByProjectID(p.id))
                )

                const allTasks = tasksPerProject.flat()
                const projectTasks = Array.from(
                    new Map(allTasks.map((task) => [task.id, task])).values()
                )

                setUserTasks(projectTasks)

            } catch (err) {
                setError(err.message || 'Failed to load User')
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
                navigate('/404', { replace: true })
            }
        }

        loadFriends()
    }, [userid])


    const addFriend= async (e) => {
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
            
            //window.location.reload();
        }
    }

    const rmFriend= async (e) => {
    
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
            
            //window.location.reload();
        }
    }

    const sections = [
        {
            label: 'Workspaces',
            items: userWorkspaces,
            getId:   (obj) => obj?.id,
            getName: (obj) => obj?.name ?? '-',
            getPath: (obj) => `/workspaces/${obj?.id}`,
        },
        {
            label: 'Projects',
            items: userProjects,
            getId:   (obj) => obj?.id,
            getName: (obj) => obj?.name ?? '-',
            getPath: (obj) => `/projects/${obj?.id}`,
        },
        {
            label: 'Tasks',
            items: userTasks,
            getId:   (obj) => obj?.id,
            getName: (obj) => obj?.name ?? '-',
            getPath: (obj) => `/tasks/${obj?.id}`,
        },
    ]

    return (
    <AppLayout user={user} onLogout={onLogout}>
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

            {error && <p className="text-red-400 text-sm">Error: {error}</p>}

            {!error && (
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
                        {sections.map(({ label, items, getId, getName, getPath }) => (
                                <div key={label}>
                                    <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">
                                        {label}
                                    </h3>
                                    <div className="flex flex-col gap-1">
                                        {items.length === 0 ? (
                                            <p className="text-gray-500 text-sm italic">
                                                {label === "Tasks"
                                                    ? `No tasks to be displayed`
                                                    : `You and ${user?.first_name ?? "this user"} have no ${label} in common`
                                                }
                                            </p>
                                        ) : (
                                            items.map((obj) => (
                                                <Link
                                                    key={getId(obj)}
                                                    to={getPath(obj)}
                                                    className="flex items-center justify-between text-sm text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-2 rounded-lg transition-colors"
                                                >
                                                    <span>{getName(obj)}</span>
                                                    {label === "Tasks" && <Priority priority={obj.priority} />}
                                                </Link>
                                            ))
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