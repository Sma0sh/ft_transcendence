import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSelfUserCached, getUserContextLists, saveCachedUser } from '../services/api.service'
import AppLayout from '../components/layout/app/App_layout';
import LinkButton from "../components/layout/btn/Button_Link"
import Priority from '../components/layout/priority/Priority';

function Profile({ user, onLogout }){
    const navigate = useNavigate()
    const [profileUser, setProfileUser] = useState(null)
    const [contextLists, setContextLists] = useState({
        enterprises: [],
        workspaces: [],
        projects: [],
        tasks: [],
        friends: [],
    })
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const load = async () => {
            try {
                let thisUser = await getSelfUserCached()
                thisUser = Array.isArray(thisUser) ? (thisUser[0] || null) : thisUser

                if (thisUser && !thisUser.contextLists) {
                    const lists = await getUserContextLists(thisUser.id)
                    thisUser = { ...thisUser, contextLists: lists }
                    saveCachedUser(thisUser)
                    localStorage.setItem('user', JSON.stringify(thisUser))
                }

                setProfileUser(thisUser)
                setContextLists(thisUser?.contextLists || {})
            } catch (e) {
                console.error(e)
                setError(e.message || 'Failed to load user')
            } finally {
                setLoading(false)
            }
        }

        load()
    }, [])

    // prevent undifined behavior from the lists
    const enterprises = contextLists.enterprises || []
    const workspaces = contextLists.workspaces || []
    const projects = contextLists.projects || []
    const tasks = contextLists.tasks || []
    const friends = contextLists.friends || []

    return (
        <>
        <AppLayout user={user} onLogout={onLogout}>
            <div className="flex flex-col gap-8 max-w-auto">

                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold text-white">Your Profile</h1>
                    <LinkButton href="/edit-profile" variant="outline">Edit Profile</LinkButton>
                </div>

                {loading && <p className="text-gray-500 text-sm">Loading...</p>}
                {error && <p className="text-red-400 text-sm">Error: {error}</p>}

                {!loading && !error && (
                !profileUser ? (
                    <p className="text-gray-500 text-sm">No information about user.</p>
                ) : (
                    <div className="flex flex-col gap-6">

                        <div className="flex items-center gap-5">

                            <img
                            src={profileUser?.profile_picture || "https://static.vecteezy.com/system/resources/thumbnails/003/337/584/small/default-avatar-photo-placeholder-profile-icon-vector.jpg"}
                            alt="profile"
                            className="w-20 h-20 rounded-full object-cover border-2 border-white/10"
                            />
                            
                            <div>
                                <h2 className="text-white font-medium text-lg">
                                    {[profileUser?.first_name, profileUser?.last_name].filter(Boolean).join(' ') || '-'}
                                </h2>
                                <p className="text-gray-500 text-sm">{profileUser?.email || '-'}</p>
                            </div>
                        </div>

                        {[
                            { label: 'Enterprises', items: enterprises, base: '/enterprise' },
                            { label: 'Workspaces',  items: workspaces,  base: '/workspaces' },
                            { label: 'Projects',    items: projects,    base: '/projects' },
                            { label: 'Tasks',       items: tasks,       base: '/tasks' },
                            { label: 'Friends',     items: friends,     base: '/users' },
                        ].map((section) => (
                            <div key={section.label}>
                                <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">
                                    {section.label}
                                </h3>

                                <div className="flex flex-col gap-1">
                                    {section.items.length === 0 ? (
                                        <p className="text-gray-600 text-sm">None</p>
                                    ) : (
                                        section.items.map((item) => {
                                            return (
                                                <Link
                                                key={item.id}
                                                to={`${section.base}/${item.id}`}
                                                className="flex items-center justify-between text-sm text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-2 rounded-lg transition-colors"
                                                >
                                                    <span>{item.name}</span>
                                                    {section.base === "/tasks" && <Priority priority={item.priority} />}
                                                </Link>
                                        )}
                                    ))}
                                </div>

                            </div>
                        ))}

                    </div>
                )
                )}
            </div>
        </AppLayout>
        </>
    )
}

export default Profile