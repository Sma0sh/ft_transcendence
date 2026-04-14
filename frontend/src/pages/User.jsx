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
                const thisUser = Array.isArray(userData) ? (userData[0] || null) : userData
                setUser(thisUser)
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
                    </ul>
      ))}
    </div>
  )
}

export default UserPage