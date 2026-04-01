import { useEffect, useState } from 'react'
import { getWorkspaces } from '../../services/api.service'

export function UsersWorkspaceList() {

  const [workspaces, setWorkspaces] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

	useEffect(() => {
		const loadWorkspaces = async () => {
			try {
				const data = await getWorkspaces()
				setWorkspaces(Array.isArray(data) ? data.filter((item) => item && item.id) : [])
			} catch (err) {
				setError(err.message || 'Failed to load workspaces')
			} finally {
				setLoading(false)
			}
		}

		loadWorkspaces()
	}, [])
  
  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>
  
  return (
    <ul>
      {workspaces.map(ws => <li key={ws.id}>{ws.name}</li>)}
    </ul>
  )
}