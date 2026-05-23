import { useNavigate, useParams, Link } from 'react-router-dom'
import { getUserById, getValueFromLink } from '../services/api.service'
import { useState, useEffect } from 'react'

function UserPage() {
    const navigate = useNavigate()
    const [user, setUser] = useState(null)
    const [userWorkspaces, setUserWorkspaces] = useState([])
    const [userProjects, setUserProjects] = useState([])
    const [userTasks, setUserTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const {userid} = useParams()

    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await getUserById(userid)
                setUser(userData)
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

  return (
    <div>
        <button onClick={() => navigate('/home')}>Home</button>&nbsp;&nbsp;
        {loading && <p>Loading...</p>}
            {error && <p style={{ color: 'red' }}>Error: {error}</p>}
            {!loading && !error && (
                !user ? (
                    <p>No information about the User.</p>
                ) : (
                    <ul>
                        <h1><strong>Profile page of: </strong> {[user.first_name, user.last_name].filter(Boolean).join(' ') || '-'}</h1>
                        <li><strong>Email:</strong> {user.email || '-'}</li>
                        <li><strong>Workspaces:</strong></li>
                        <ul>
                            {userWorkspaces.length > 0 ? (userWorkspaces.map((obj) => (
                                <li key={obj.id}>
                                    <Link to={`/workspaces/${obj.workspace?.id}`}>{obj.workspace?.name || '-'}</Link>
                                </li>
                            ))) : (<li>no workspaces</li>)}
                        </ul>
                        <li><strong>Projects:</strong></li>
                        <ul>
                            {userProjects.length > 0 ? (userProjects.map((obj) => (
                                <li key={obj.project?.id}>
                                    <Link to={`/projects/${obj.project?.id}`}>{obj.project?.name || '-'}</Link>
                                </li>
                            ))) : (<li>no projecs</li>)}
                        </ul>
                        <li><strong>Tasks:</strong></li>
                        <ul>
                            {userTasks.length > 0 ? (
                                userTasks.map((obj) => (
                                    <li key={obj?.id ?? obj?.task?.id}>
                                        <Link to={`/tasks/${obj?.id ?? obj?.task?.id}`}>
                                            {obj?.name ?? obj?.task?.name ?? '-'}
                                        </Link>
                                    </li>
                                ))
                            ) : (
                                <li>no tasks</li>
                            )}
                        </ul>
                    </ul>
                )
            )}
    </div>
  )
}

export default UserPage