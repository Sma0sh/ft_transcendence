import { useNavigate, useParams, Link } from 'react-router-dom'
import { getEnterpriseById, getEnterpriseMembersByEnterpriseId, getEnterpriseWorkspacesByEnterpriseID, getSelfUser } from '../services/api.service'
import { useState, useEffect } from 'react'
import '../components/layout/popup/Popup.css'


function EnterprisePage() {
    const navigate = useNavigate()
    const [enterprise, setEnterprise] = useState(null)
    const [enterpriseMembers, setEnterpriseMembers] = useState([])
    const [enterpriseWorkspaces, setEnterpriseWorkspaces] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const {enterpriseid} = useParams()
    const [code, setCode] = useState("")

    const handleInviteToken = async (e) => {
        e.preventDefault()
        setError('')
        
        try {
            const user = await getSelfUser()
            const response = await fetch('/api/invCodeCreate/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: enterprise.name,
                    email: user.email
                })
            })

            const data = await response.json()
            console.log(data)

            if (response.ok) {
                setCode(data.inv_code)
            } else {
                setError(data.error || 'Failed to create an invite code')
            }
        } catch (err) {
            setError("Network error - is backend running?");
        }
    }

    const handleLogout = () => {
        onLogout()
        window.location.href = '/'
    }

    useEffect(() => {
        const loadEnterprise = async () => {
            try {
                const [enterpriseData, membersData, workspacesData] = await Promise.all([
                    getEnterpriseById(enterpriseid),
                    getEnterpriseMembersByEnterpriseId(enterpriseid),
                    getEnterpriseWorkspacesByEnterpriseID(enterpriseid)
                ])
                setEnterprise(Array.isArray(enterpriseData) ? (enterpriseData[0] || null) : enterpriseData)
                setEnterpriseMembers(Array.isArray(membersData) ? membersData : [])
                setEnterpriseWorkspaces(Array.isArray(workspacesData) ? workspacesData : [])
                console.log(enterpriseData)
            } catch (err) {
                setError(err.message || 'Failed to load enterprise')
            } finally {
                setLoading(false)
            }
        }
        loadEnterprise()
    }, [])

  return (
    <div>
        <div className="buttons">
            <button onClick={() => navigate('/home')}>Home</button>
            <button onClick={handleInviteToken}>Invite Token</button>
        </div>
        <div>
            <p>CODE: {code}</p>
        </div>
        {loading && <p>Loading...</p>}
            {error && <p style={{ color: 'red' }}>Error: {error}</p>}
            {!loading && !error && (
                !enterprise ? (
                    <p>No information about the enterprise.</p>
                ) : (
                    <ul>
                        <li><strong>Enterprise</strong> {enterprise.id || '-'}</li>
                        <li><strong>Enterprise name</strong> {enterprise.name || '-'}</li>
                        <li>
                            <strong>Enterprise members:</strong>
                            {enterpriseMembers.length > 0 ? (
                                <ul>
                                    {enterpriseMembers.map((member) => (
                                        <li key={member.id}>
                                             <Link to={`/users/${member.user?.id}`}>{[member.user?.first_name, member.user?.last_name].filter(Boolean).join(' ') || member.user?.email || '-'}</Link>
                                        </li>
                                    ))}
                                </ul>
                            ) : '-'}
                        </li>
                        <li>
                            <strong>Enterprise workspaces:</strong>
                            {enterpriseWorkspaces.length > 0 ? (
                                <ul>
                                    {enterpriseWorkspaces.map((workspace) => (
                                        <li key={workspace.id}><Link to={`/workspaces/${workspace.id}`}>{workspace.name}</Link></li>
                                    ))}
                                </ul>
                            ) : '-'}
                        </li>
                    </ul>
      ))}
    </div>
  )
}

export default EnterprisePage