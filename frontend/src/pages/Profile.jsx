import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { getSelfUser } from '../services/api.service'
import { UsersWorkspaceList } from '../components/lists/Workspaces'
import { UsersProjectList } from '../components/lists/Projects'
import { UsersTaskList } from '../components/lists/Tasks'
import '../index.css'
import { getEnterprise } from '../services/api.service'

function UsersEnterpriseList() {

  const [enterprises, setEnterprises] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

    useEffect(() => {
        const loadEnterprises = async () => {
            try {
                const data = await getEnterprise()
                setEnterprises(Array.isArray(data) ? data.filter((item) => item && item.id) : [])
            } catch (err) {
                setError(err.message || 'Failed to load Enterprises')
            } finally {
                setLoading(false)
            }
        }

        loadEnterprises()
    }, [])
  
  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>
  
  return (
    <ul>
      {enterprises.map(ws => <li key={ws.id}>{ws.name}</li>)}
    </ul>
  )
}

function Profile({ user, onLogout }){
    const navigate = useNavigate()
    const [profileUser, setProfileUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const handleLogout = () => {
        onLogout()
        window.location.href = '/'
    }

    useEffect(() => {
        const loadUser = async () => {
            try {
                const data = await getSelfUser()
                setProfileUser(Array.isArray(data) ? (data[0] || null) : data)
            } catch (err) {
                setError(err.message || 'Failed to load self user')
            } finally {
                setLoading(false)
            }
        }
        loadUser()
    }, [])



    return (
        <>
        <div>
            <h1>Welcome to your profile page</h1>
            {user && <p>Logged in as: <strong>{[user.first_name, user.last_name].filter(Boolean).join(' ') || user.email}</strong></p>}
            <button onClick={handleLogout}>Logout</button>	
            <h2>Go back home</h2>
            <button onClick={() => navigate('/home')}>Home</button>		
            <h2>Your profile</h2>
            
            {loading && <p>Loading...</p>}
            {error && <p style={{ color: 'red' }}>Error: {error}</p>}
            {!loading && !error && (
                !profileUser ? (
                    <p>No information about user.</p>
                ) : (
                <ul>
                    <li><strong>First name:</strong> {profileUser.first_name || '-'}</li>
                    <li><strong>Last name:</strong> {profileUser.last_name || '-'}</li>
                    <li><strong>Email:</strong> {profileUser.email || '-'}</li>
                    <li><strong>Enterprise:</strong> <UsersEnterpriseList /></li>
                    <li><strong>Workspaces:</strong> <UsersWorkspaceList /></li>
                    <li><strong>Projects:</strong> <UsersProjectList /></li>
                    <li><strong>Tasks:</strong> <UsersTaskList /></li>
                </ul>
                )
            )}
        </div>
        </>
    )
}

export default Profile

