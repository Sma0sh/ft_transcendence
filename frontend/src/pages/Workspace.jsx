import { useNavigate, useParams, Link } from 'react-router-dom'
import { getWorkspaceById, getWorkspaceMembersByWorkspaceId, getWorkspaceProjectsByWorkspaceID } from '../services/api.service'
import { useState, useEffect } from 'react'
import { Popup } from '../components/layout/popup/Popup'


function WorkspacePage() {
    const navigate = useNavigate()
    const [workspace, setWorkspace] = useState(null)
    const [workspaceMembers, setWorkspaceMembers] = useState([])
    const [workspaceProjects, setWorkspaceProjects] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const { workspaceid } = useParams()
    const [buttonPopup, setButtonPopup] = useState(false)

    useEffect(() => {
        const loadWorkspace = async () => {
            try {
                const [workspaceData, workspaceMembers, workspaceProjects] = await Promise.all([
                    getWorkspaceById(workspaceid),
                    getWorkspaceMembersByWorkspaceId(workspaceid),
                    getWorkspaceProjectsByWorkspaceID(workspaceid)
                ])
                setWorkspace(Array.isArray(workspaceData) ? (workspaceData[0] || null) : workspaceData)
                setWorkspaceMembers(Array.isArray(workspaceMembers) ? workspaceMembers : [])
                setWorkspaceProjects(Array.isArray(workspaceProjects) ? workspaceProjects : [])
            } catch (err) {
                setError(err.message || 'Failed to load workspace')
            } finally {
                setLoading(false)
            }
        }
        loadWorkspace()
    }, [])

  return (
    <div>
        <main>
            <button onClick={() => navigate('/home')}>Home</button>
            <button onClick={() => setButtonPopup(true)}>Add project</button>
            {loading && <p>Loading...</p>}
                {error && <p style={{ color: 'red' }}>Error: {error}</p>}
                {!loading && !error && (
                    !workspace ? (
                        <p>No information about the workspace.</p>
                    ) : (
                        <ul>
                            <h1><strong>workspace name</strong> {workspace.name || '-'}</h1>
                            <li><strong>Workspace </strong> {workspace.id || '-'}</li>
                            <li>
                                <strong>workspace members:</strong>
                                {workspaceMembers.length > 0 ? (
                                    <ul>
                                        {workspaceMembers.map((member) => (
                                            <li key={member.id}> {/* TODO distinguish member from owner */}
                                                <Link to={`/users/${member.user?.id}`}>{[member.user?.first_name, member.user?.last_name].filter(Boolean).join(' ') || member.user?.email || '-'}</Link>
                                            </li>
                                        ))}
                                    </ul>
                                ) : '-'}
                            </li>
                            <li>
                                <strong>workspace projects:</strong>
                                {workspaceProjects.length > 0 ? (
                                    <ul>
                                        {workspaceProjects.map((project) => (
                                            <li key={project.id}>
                                                <Link to={`/projects/${project.id}`}>{project.name || '-'}</Link>
                                            </li>
                                        ))}
                                    </ul>
                                ) : '-'}
                            </li>
                        </ul>
                                    )
                            )}
        </main>
        <Popup trigger={buttonPopup} setTrigger={setButtonPopup}>
            <h3>my popup</h3>
        </Popup>
    </div>
  )
}

export default WorkspacePage