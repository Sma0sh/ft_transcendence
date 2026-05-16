import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSelfUserCached, getUserContextLists, saveCachedUser, getTasks } from '../services/api.service'
import { Popup } from '../components/layout/popup/Popup'
import '../index.css'

function normalizeErrorMessage(err) {
    if (!err) return 'Unknown error'
    if (typeof err === 'string') return err
    if (Array.isArray(err)) return err.join(', ')
    if (typeof err === 'object') {
        if (typeof err.error === 'string') return err.error
        if (Array.isArray(err.error)) return err.error.join(', ')
        try {
            return JSON.stringify(err)
        } catch {
            return 'Unexpected error format'
        }
    }
    return String(err)
}

function AllTasksPage({ user, onLogout }) {
    const navigate = useNavigate()
    const [profileUser, setProfileUser] = useState(null)
    const [tasksList, setTasksList] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [buttonPopup, setButtonPopup] = useState(false)
    const [errorPop, setErrorPop] = useState('')
    const [availableProjectsToAdd, setAvailableProjectsToAdd] = useState([])
    const [formDataAddTask, setFormDataAddTask] = useState({
        email: "",
        name: "",
        description: "",
        priority: 0,
        dueDate: "",
        project_id: "",
    })

    useEffect(() => {
        const loadUser = async () => {
            try {
                const data = await getSelfUserCached()
                let thisUser = Array.isArray(data) ? (data[0] || null) : data
                if (thisUser && !thisUser.contextLists) {
                    const contextLists = await getUserContextLists(thisUser.id)
                    thisUser = { ...thisUser, contextLists }
                    saveCachedUser(thisUser)
                    localStorage.setItem('user', JSON.stringify(thisUser))
                }

                const projects = (thisUser?.contextLists?.projects || []).filter(
                    (p) => p?.id
                )
                setAvailableProjectsToAdd(projects)

                setFormDataAddTask((prev) => ({
                    ...prev,
                    email: thisUser?.email || '',
                    project_id: projects[0]?.id || '',
                }))

                setProfileUser(thisUser)
                const allVisibleTasks = await getTasks()
                setTasksList(Array.isArray(allVisibleTasks) ? allVisibleTasks : [])
            } catch (err) {
                setError(err.message || 'Failed to load user')
            } finally {
                setLoading(false)
            }
        }
        loadUser()
    }, []) 

    function handleChangeAddTask(e) {
        const { name, value } = e.target
        setFormDataAddTask({ ...formDataAddTask, [name]: value })
    }

    const handleSubmitAddTask = async (e) => {
        e.preventDefault()
        setLoading(true)
        setErrorPop('')

        try {
            const payload = {
                ...formDataAddTask,
                priority: Number(formDataAddTask.priority),
            }
            const response = await fetch('/api/taskCreate/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })

            const data = await response.json()

            if (response.ok) {
                setButtonPopup(false)
                await getSelfUserCached(true)
                window.location.reload()
            } else {
                setErrorPop(normalizeErrorMessage(data))
            }
        } catch (err) {
            setErrorPop('Network error - is backend running?')
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <div>
                <main>
                    <button onClick={() => navigate('/home')}>Home</button>
                    <button onClick={() => setButtonPopup(true)}>Add task</button>
                    <h1>Welcome to all Tasks page</h1>
                    {loading && <p>Loading...</p>}
                    {error && <p style={{ color: 'red' }}>Error: {error}</p>}
                    {!loading && !error && (
                        !profileUser ? (
                            <p>No information about user.</p>
                        ) : (
                            <ul>
                                {tasksList.map((obj) => (
                                    <li key={obj.id}>
                                        <Link to={`/tasks/${obj.id}`}>{obj.name}</Link>
                                    </li>
                                ))}
                            </ul>
                        )
                    )}
                </main>
                <Popup trigger={buttonPopup} setTrigger={setButtonPopup}>
                    <h3>Create Task</h3>
                    <form onSubmit={handleSubmitAddTask}>
                        {errorPop && <div className="error">{errorPop}</div>}
                        <input
                            type="text"
                            name="name"
                            placeholder="Name"
                            value={formDataAddTask.name}
                            onChange={handleChangeAddTask}
                            required
                        />
                        <select
                            name="project_id"
                            value={formDataAddTask.project_id}
                            onChange={handleChangeAddTask}
                            required
                        >
                            <option value="">Select project</option>
                            {availableProjectsToAdd.map((obj) => (
                                <option key={obj.id} value={obj.id}>
                                    {obj.name}
                                </option>
                            ))}
                        </select>
                        <textarea
                            name="description"
                            placeholder="Description"
                            value={formDataAddTask.description}
                            onChange={handleChangeAddTask}
                            required
                        />
                        <select
                            name="priority"
                            value={formDataAddTask.priority}
                            onChange={handleChangeAddTask}
                            required
                        >
                            <option value="0">Select priority</option>
                            <option value="1">High</option>
                            <option value="2">Medium</option>
                            <option value="3">Low</option>
                        </select>
                        <input
                            type="date"
                            name="dueDate"
                            value={formDataAddTask.dueDate}
                            onChange={handleChangeAddTask}
                            required
                        />
                        <div className="buttons">
                            <button type="submit">Add</button>
                        </div>
                    </form>
                </Popup>
            </div>
        </>
    )
}

export default AllTasksPage