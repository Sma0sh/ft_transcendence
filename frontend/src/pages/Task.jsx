import { useNavigate, useParams, Link } from 'react-router-dom'
import { getTaskById } from '../services/api.service'
import { useState, useEffect } from 'react'

function TaskPage() {
    const navigate = useNavigate()
    const [task, setTask] = useState(null)
    const [TaskMembers, setTaskMembers] = useState([])
    const [taskCreator, setTaskCreator] = useState([])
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
                const normalizedTask = Array.isArray(taskData) ? (taskData[0] || null) : taskData
                setTaskMembers(Array.isArray(normalizedTask?.assigned_to) ? normalizedTask.assigned_to : [])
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
                    <div>
                        <h1><strong>Task name</strong> {task.name || '-'}</h1>
                        <ul>
                            <li><strong>Task </strong> {task.id || '-'}</li>
                            <li><strong>Task description:</strong> {task.description || '-'}</li>
                            <li><strong>Task created at:</strong> {task.created_at || '-'}</li>
                            <li><strong>Task created by: </strong>
                                <Link to={`/users/${task.created_by?.id}`}>{[task.created_by?.first_name, task.created_by?.last_name].filter(Boolean).join(' ') || 'no creator visible'}</Link>
                            </li>
                            <li><strong>Task assigned to: </strong></li>
                            {task.assigned_to?.filter((obj) => obj.id !== task.created_by?.id).map((obj) => (
                                <li key={obj.id}>
                                    <Link to={`/users/${obj.id}`}>{[obj.first_name, obj.last_name].filter(Boolean).join(' ') || obj.user?.email || 'No visible member'}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
    </div>
  )
}

export default TaskPage