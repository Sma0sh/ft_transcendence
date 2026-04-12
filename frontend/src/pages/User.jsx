import { useNavigate, useParams, Link } from 'react-router-dom'
import { getUserById, getUserContextLists } from '../services/api.service'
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
                const [userData, contextLists] = await Promise.all([
                    getUserById(userid),
                    getUserContextLists(userid)
                ])
                const thisUser = Array.isArray(userData) ? (userData[0] || null) : userData
                setUser(thisUser)
                setUserWorkspaces(Array.isArray(contextLists?.workspaces) ? contextLists.workspaces : [])
                setUserProjects(Array.isArray(contextLists?.projects) ? contextLists.projects : [])
                setUserTasks(Array.isArray(contextLists?.tasks) ? contextLists.tasks : [])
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
                        <li><strong>Password:</strong> {user.password || 'no visible password'}</li>
                        <li><strong>Workspaces:</strong></li>
                            <ul>
                                {Array.isArray(userWorkspaces) && userWorkspaces.length > 0 ? (
                                    userWorkspaces.map((ws) => (
                                        <li key={ws.id}>
                                            <Link to={`/workspaces/${ws.id}`}>{ws.name || `Workspace ${ws.id}`}</Link>
                                        </li>
                                    ))
                                ) : (
                                    <li>No visible workspaces</li>
                                )} 
                            </ul>
                        <li><strong>Projects:</strong></li>
                            <ul>
                                {userProjects.map((project) => (
                                    <li key={project.id}>
                                        <Link to={`/projects/${project.id}`}>{project.name || `Project ${project.id}`}</Link>
                                    </li>
                                ))}
                            </ul>
                        <li><strong>Tasks:</strong></li>
                            <ul>
                                {userTasks.map((task) => (
                                    <li key={task.id}>
                                        <Link to={`/tasks/${task.id}`}>{task.name || `Task ${task.id}`}</Link>
                                    </li>
                                ))}
                            </ul>
                    </ul>
      ))}
    </div>
  )
}

export default UserPage