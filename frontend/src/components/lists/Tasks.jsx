import { useEffect, useState } from 'react'
import { getTasks } from '../../services/api.service'

export function UsersTaskList() {

  const [Tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

    useEffect(() => {
        const loadTasks = async () => {
            try {
                const data = await getTasks()
                setTasks(Array.isArray(data) ? data.filter((item) => item && item.id) : [])
            } catch (err) {
                setError(err.message || 'Failed to load Tasks')
            } finally {
                setLoading(false)
            }
        }

        loadTasks()
    }, [])
  
  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>
  
  return (
    <ul>
      {Tasks.map(ws => <li key={ws.id}>{ws.name}</li>)}
    </ul>
  )
}