import { useNavigate, useParams, Link } from 'react-router-dom'
import { getTaskById } from '../services/api.service'
import { useState, useEffect } from 'react'
import './styles/Popup.css'

const USERS = ["TEST 2", "TEST 3", "TEST 1", "TEST 4"];

function TaskPage() {
    const navigate = useNavigate()
    const [task, setTask] = useState(null)
    const [TaskMembers, setTaskMembers] = useState([])
    const [taskCreator, setTaskCreator] = useState([])
    // const [projectTasks, setProjectTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const {taskid} = useParams()
    //popup edit
    const [showPopup, setShowPopup] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        status: "",
        priority: 0
	})
    //popup users
    const [showPopupSec, setShowPopupSec] = useState(false);
    const [assignees, setAssignees] = useState([""]);

    //popup edit
    function handleChange(e) {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    }

    function handleSubmit(e) {
        e.preventDefault();
        console.log(formData);
    }

    //popup users
    function addRow() {
        setAssignees([...assignees, ""]);
    }

    function updateRow(index, value) {
        const updated = [...assignees];
        updated[index] = value;
        setAssignees(updated);
    }

    function confirm() {
        console.log("Assigned users:", assignees.filter(Boolean));
        setShowPopupSec(false);
    }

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

                <div className="buttons">
                    <button onClick={() => setShowPopup(true)}> Edit </button>
                    <button onClick={() => setShowPopupSec(true)}> Manage Users </button>
                </div>

                {/* PopUp 1 to edit */}
                {showPopup && (
                    <div className='overlay'>
                        <div className='popup'>
                            <form onSubmit={handleSubmit}>

                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Name"
                                    value={formData.name}
                                    onChange={handleChange}
                                />

                                <textarea
                                    name="description"
                                    placeholder="Description"
                                    value={formData.description}
                                    onChange={handleChange}
                                />

                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                >
                                    <option value="todo">To Do</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="done">Done</option>
                                </select>

                                <input
                                    type="number"
                                    name="priority"
                                    value={formData.priority}
                                    onChange={handleChange}
                                />

                                <p>*Inputs can be left in blank*</p>

                                <div className="buttons">
                                    <button type="submit">Save</button>
                                    <button type="button" onClick={() => setShowPopup(false)}> Close </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* PopUp 2 to assing user to a certain task */}
                {showPopupSec && (
                    <div className="overlay">
                        <div className="popup">
                            <h3>Users</h3>
                            
                            <div className="assign-list">
                                {assignees.map((user, i) => {
                                    const available = USERS.filter(
                                        (u) => !assignees.includes(u) || u === user
                                    );

                                    return (
                                        <select
                                            key={i}
                                            value={user}
                                            onChange={(e) => updateRow(i, e.target.value)}
                                        >
                                        <option value="">Assigned User</option>
                                        {available.map((u) => (
                                            <option key={u} value={u}> {u} </option>
                                            ))}
                                        </select>
                                    );
                                })}

                                <button type="button" className="add-btn" onClick={addRow}> + </button>
                            </div>

                            <div className="buttons">
                                    <button onClick={confirm}>Confirm</button>
                                    <button onClick={() => setShowPopupSec(false)}>Cancel</button>
                            </div>
                        </div>
                    </div>
                )}
    </div>
  )
}

export default TaskPage