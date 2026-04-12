import { useNavigate, useParams } from 'react-router-dom'
import { getTaskById } from '../services/api.service'
import { useState, useEffect } from 'react'

function TaskPage() {
    const navigate = useNavigate()
    const [task, setTask] = useState(null)
    // const [projectMembers, setProjectMembers] = useState([])
    // const [projectTasks, setProjectTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const {taskid} = useParams()

    const handleLogout = () => {
        onLogout()
        window.location.href = '/'
    }

    useEffect(() => {
        const loadTask = async () => {
            try {
                const taskData = await getTaskById(taskid)
                setTask(Array.isArray(taskData) ? (taskData[0] || null) : taskData)
            } catch (err) {
                setError(err.message || 'Failed to load Project')
            } finally {
                setLoading(false)
            }
        }
        loadTask()
    }, [])

  return (
    <div>
        <button onClick={() => navigate('/home')}>Home</button>
        {loading && <p>Loading...</p>}
            {error && <p style={{ color: 'red' }}>Error: {error}</p>}
            {!loading && !error && (
                !task ? (
                    <p>No information about the Task.</p>
                ) : (
                    <ul>
                        <h1><strong>Task name</strong> {task.name || '-'}</h1>
                        <li><strong>Task </strong> {task.id || '-'}</li>
                        <li>
                            <strong>Task description:</strong> {task.description || '-'}
                        </li>
                        <li>
                            <strong>Task created at:</strong> {task.created_at || '-'}
                        </li>
                    </ul>
      ))}
    </div>
  )
}

export default TaskPage