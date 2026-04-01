import { useEffect, useState } from 'react'
import { getProjects } from '../../services/api.service'

export function UsersProjectList() {

  const [Projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

    useEffect(() => {
        const loadProjects = async () => {
            try {
                const data = await getProjects()
                setProjects(Array.isArray(data) ? data.filter((item) => item && item.id) : [])
            } catch (err) {
                setError(err.message || 'Failed to load Projects')
            } finally {
                setLoading(false)
            }
        }

        loadProjects()
    }, [])
  
  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>
  
  return (
    <ul>
      {Projects.map(ws => <li key={ws.id}>{ws.name}</li>)}
    </ul>
  )
}