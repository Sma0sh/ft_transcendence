import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import '../index.css'
import { getSelfUserCached, getUserContextLists, saveCachedUser, getTasks } from '../services/api.service'
import { Popup } from '../components/layout/popup/Popup'

function AllTasksPage({ user, onLogout }) {
    const navigate = useNavigate()
    const [profileUser, setProfileUser] = useState(null)
    const [TasksList, setTasksList] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [buttonPopup, setButtonPopup] = useState(false)
    const [errorPop, setErrorPop] = useState('')
    const [formDataAddTask, setFormDataAddTask] = useState({
        email: "",
        name: "",
        description: "",
        priority: 0,
        dueDate: "",
        project_id: 0,
    })
    useEffect(() => {
        const loadUser = async () => {
            const data = await getSelfUserCached();

            setFormDataAddTask((prev) => ({
                ...prev,
                email: data.email,
            }));
        };
        loadUser();
    }, []);

    function handleChangeAddTask(e) {
        const { name, value } = e.target;
        setFormDataAddTask({
            ...formDataAddTask,
            [name]: value
        });
    }

    const handleSubmitAddTask = async (e) => {
        e.preventDefault()
        setLoading(true)
        setErrorPop('')
    
        try {
            const response = await fetch('/api/taskCreate/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formDataAddTask)
            })
    
            const data = await response.json()
            console.log(data);

            if (response.ok) {
                setButtonPopup(false);
                await getSelfUserCached(true);
                window.location.reload();
            } else {
                setErrorPop(data)
            }
        } catch (err) {
            setErrorPop('Network error - is backend running?')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        const loadUser = async () => {
            try {
                const data = await getSelfUserCached()
                let thisUser = Array.isArray(data) ? (data[0] || null) : data
                if (thisUser && !thisUser.contextLists) {
                    const contextLists = await getUserContextLists(thisUser.id)
                    thisUser = {
                        ...thisUser,
                        contextLists,
                    }
                    saveCachedUser(thisUser)
                    localStorage.setItem('user', JSON.stringify(thisUser))
                }
                setProfileUser(thisUser)
                const allVisibleTasks = await getTasks()
                setTasksList(Array.isArray(allVisibleTasks) ? allVisibleTasks : [])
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
                            {TasksList.map((obj) => (
                                <li key={obj.id}>
                                    <Link to={`/Tasks/${obj.id}`}>{obj.name}</Link>
                                </li>
                            ))}
                        </ul>
                    )
                )}
                </main>
                <Popup trigger={buttonPopup} setTrigger={setButtonPopup}>
                    <h3>Create Task</h3>
                    <form onSubmit={handleSubmitAddTask}>
                    {error && <div className="error">{error}</div>}
                        <input
                            type="text"
                            name="name"
                            placeholder="Name"
                            value={formDataAddTask.name}
                            onChange={handleChangeAddTask}
                            required
                        />
                        <input
                            type="number"
                            name="project_id"
                            value={formDataAddTask.project_id}
                            onChange={handleChangeAddTask}
                            required
                        />
                        <textarea
                            name="description"
                            placeholder="Description"
                            value={formDataAddTask.description}
                            onChange={handleChangeAddTask}
                            required
                        />
                        <input
                            type="number"
                            name="priority"
                            value={formDataAddTask.priority}
                            onChange={handleChangeAddTask}
                            required
                        />
                        <input
                            type="date"
                            name="dueDate"
                            value={formDataAddTask.dueDate}
                            onChange={handleChangeAddTask}
                            required
                        />
                        <div className="buttons">
                            <button type="submit"> Add </button>
                        </div>
                    </form>
                </Popup>
            </div>
        </>
    )
}

export default AllTasksPage

