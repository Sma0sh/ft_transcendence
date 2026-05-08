import { useNavigate, useParams, Link } from 'react-router-dom'
import { getTaskById, getToken, getCommentsByTaskId, getSelfUser, getProjectMembersByProjectId } from '../services/api.service'
import { useState, useEffect, useCallback } from 'react'
import { connectProjectSocket } from '../services/websocket.service'
import '../components/layout/popup/Popup.css'

function TaskPage() {
    const navigate = useNavigate()
    const [task, setTask] = useState(null)
    const [taskMembers, setTaskMembers] = useState([])
    const [taskCreator, setTaskCreator] = useState([])
    // const [projectTasks, setProjectTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const {taskid} = useParams()
    //popup edit
    const [showPopupEditTask, setShowPopupEditTask] = useState(false);
    const [formDataEditTask, setFormDataEditTask] = useState({
        id: taskid,
        name: "",
        description: "",
        status: "",
        priority: -1,
        dueDate: "",
	})
    //popup users
    const [showPopupMangUsers, setShowPopupMangUsers] = useState(false)
    const [allUsers, setAllUsers] = useState([])
    const [addSlots, setAddSlots] = useState([])
    //comments
    const [comments, setComments] = useState([])
    const [newComment, setNewComment] = useState("")

    const toErrorMessage = (value, fallback = 'Something went wrong') => {
        if (typeof value === 'string') return value
        if (Array.isArray(value)) return value.join(', ')
        if (value && typeof value === 'object') {
            if (typeof value.error === 'string') return value.error
            if (typeof value.detail === 'string') return value.detail
            try {
                return JSON.stringify(value)
            } catch {
                return fallback
            }
        }
        return fallback
    }

    const loadTaskData = useCallback(async () => {
        const taskData = await getTaskById(taskid)
        const normalizedTask = Array.isArray(taskData) ? (taskData[0] || null) : taskData
        setTask(normalizedTask)
        setTaskMembers(Array.isArray(normalizedTask?.assigned_to) ? normalizedTask.assigned_to : [])
        setFormDataEditTask({
            id: normalizedTask?.id,
            name: normalizedTask?.name || "",
            description: normalizedTask?.description || "",
            status: normalizedTask?.status || "todo",
            priority: normalizedTask?.priority ?? 0,
            dueDate: normalizedTask?.due_date || "",
        })

        const commentsData = await getCommentsByTaskId(taskid)
        setComments(commentsData)
        return normalizedTask
    }, [taskid])

    const handleAddComment = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
    
        try {
            const user = await getSelfUser()
            const response = await fetch('/api/newComment/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userEmail: user.email,
                    taskId: taskid,
                    comment: newComment
                })
            })
    
            const data = await response.json()
            console.log(data);

            if (response.ok){
                setNewComment('');
            } else {
                setError(toErrorMessage(data, 'Failed to add comment'))
            }
        } catch (err) {
            setError('Network error - is backend running?')
        } finally {
            setLoading(false)
            window.location.reload();
        }
    }

    //popup edit
    function handleChangeEditTask(e) {
        const { name, value } = e.target;
        setFormDataEditTask({
            ...formDataEditTask,
            [name]: value
        });
    }

    const handleSubmitEditTask = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
    
        try {
            const response = await fetch('/api/taskEdit/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formDataEditTask)
            })
    
            const data = await response.json()
            console.log(data);

            if (response.ok) {
                setShowPopupEditTask(false);
                await getSelfUserCached(true);
            } else {
                setError(toErrorMessage(data, 'Failed to edit task'))
            }
        } catch (err) {
            setError('Network error - is backend running?')
        } finally {
            setLoading(false)
            window.location.reload();
        }
    }

    //popup users
    const handleSubmitMangUsers= async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
    
        try {
            const response = await fetch('/api/userManage/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id: taskid,
                    taskMembers: taskMembers
                })
            })
    
            const data = await response.json()
            console.log(data);

            if (response.ok) {
                setShowPopupMangUsers(false);
                await getSelfUserCached(true);
            } else {
                setError(toErrorMessage(data, 'Failed to manage users'))
            }
        } catch (err) {
            setError('Network error - is backend running?')
        } finally {
            setLoading(false)
            window.location.reload();
        }
    }

    // delete task
    const deleteTask= async (e) => {
        setLoading(true)
        setError('')

        try {
            const token = getToken()
            const response = await fetch(`/api/tasks/${taskid}/`, {
                method: 'DELETE',
                headers: {
                    "Authorization": `Bearer ${token}`,
                },
            })

            if (response.ok) {
                await getSelfUserCached(true);
                window.location.reload();
            } else {
                let errorMessage = 'Failed to delete'
                try {
                    const data = await response.json()
                    errorMessage = toErrorMessage(data, errorMessage)
                } catch (e) {}
                setError(errorMessage)
            }
        } catch (err) {
            setError('Network error - is backend running?')
        } finally {
            setLoading(false)
            window.location.reload();
        }
    }

    useEffect(() => {
        const loadTask = async () => {
            try {
                const taskData = await getTaskById(taskid)
                console.log(taskData)
                setTask(Array.isArray(taskData) ? (taskData[0] || null) : taskData)
                const normalizedTask = Array.isArray(taskData) ? (taskData[0] || null) : taskData
                setTaskMembers(Array.isArray(normalizedTask?.assigned_to) ? normalizedTask.assigned_to : [])
                setFormDataEditTask({
                    id: taskData.id,
                    name: taskData.name,
                    description: taskData.description,
                    status: taskData.status,
                    priority: taskData.priority,
                    dueDate: taskData.due_date,
                })
                const usersData = await getProjectMembersByProjectId(taskData.project.id)
                setAllUsers(usersData.map((item) => item.user))
                const commentsData = await getCommentsByTaskId(taskid)
                setComments(commentsData)
            } catch (err) {
                setError(err.message || 'Failed to load Project')
            } finally {
                setLoading(false)
            }
        }
        loadTask()
    }, [taskid, loadTaskData])

    useEffect(() => {
        if (!task?.project?.id) return undefined

        const token = getToken()
        if (!token) return undefined

        const socket = connectProjectSocket({
            projectId: task.project.id,
            token,
            onMessage: async (message) => {
                const changedTaskId = message?.task?.id || message?.comment?.task_id
                if (String(changedTaskId) !== String(taskid)) {
                    return
                }
                try {
                    await loadTaskData()
                } catch (error) {
                    console.error('Failed to refresh task after websocket event', error)
                }
            },
            onError: (event) => {
                console.error('Websocket error', event)
            },
        })

        return () => {
            if (socket) socket.close()
        }
    }, [task?.project?.id, taskid, loadTaskData])

  return (
    <div>
        <button onClick={() => navigate('/profile')}>Profile</button>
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
            <button onClick={() => setShowPopupEditTask(true)}> Edit </button>

            <button 
                className="remove-btn" 
                onClick={() => deleteTask()}
            > 
                Delete Task 
            </button>

            <button onClick={() => setShowPopupMangUsers(true)}> Manage Users </button>
        </div>

        {/* PopUp 1 to edit */}
        {showPopupEditTask && (
            <div className='overlay'>
                <div className='popup'>
                    <h3>Edit Task</h3>

                    <form onSubmit={handleSubmitEditTask}>
                        <input
                            type="text"
                            name="name"
                            placeholder="Name"
                            value={formDataEditTask.name}
                            onChange={handleChangeEditTask}
                        />

                        <textarea
                            name="description"
                            placeholder="Description"
                            value={formDataEditTask.description}
                            onChange={handleChangeEditTask}
                        />

                        <select
                            name="status"
                            value={formDataEditTask.status}
                            onChange={handleChangeEditTask}
                        >
                            <option value="todo">To Do</option>
                            <option value="in_progress">In Progress</option>
                            <option value="done">Done</option>
                        </select>

                        <select
                            name="priority"
                            value={formDataEditTask.priority}
                            onChange={handleChangeEditTask}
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
                            value={formDataEditTask.dueDate}
                            onChange={handleChangeEditTask}
                        />

                        <div className="buttons">
                            <button type="submit" > Save </button>
                            <button type="button" onClick={() => setShowPopupEditTask(false)}> Close </button>
                        </div>
                    </form>
                </div>
            </div>
        )}

        {/* PopUp 2 to manage users NOT WORKING ADDING USERS OUTSIDE OF THE PROJECT */ }
        {showPopupMangUsers && ( 
            <div className="overlay">
                <div className="popup">
                    <h3>Manage Users</h3>
                    
                        <div className="assign-list">
                            {taskMembers.map((user) => (
                                <div key={user.id} className="user-row">

                                <span>
                                    {[user.first_name, user.last_name]
                                    .filter(Boolean)
                                    .join(" ") || user.email}
                                </span>

                                <button
                                    type="button"
                                    onClick={() =>
                                    setTaskMembers((prev) =>
                                        prev.filter((u) => u.id !== user.id)
                                    )
                                    }
                                >
                                    X
                                </button>

                                </div>
                            ))}

                            {addSlots.map((slotId, index) => (
                                <div key={slotId} className="user-row">
                                    <select
                                        autoFocus
                                        onChange={(e) => {
                                            const user = allUsers.find(
                                                (u) => u.id === parseInt(e.target.value)
                                            );
                                            if (!user) return;

                                            setTaskMembers((prev) => {
                                                if (prev.some((u) => u.id === user.id)) return prev;
                                                return [...prev, user];
                                            });

                                            setAddSlots((prev) =>
                                                prev.filter((id) => id !== slotId)
                                            );
                                        }}
                                    >
                                        <option value="">Select user</option>

                                        {allUsers
                                            .filter((u) => !taskMembers.some((a) => a.id === u.id))
                                            .map((u) => (
                                                <option key={u.id} value={u.id}>
                                                    {u.first_name} {u.last_name}
                                                </option>
                                        ))}
                                    </select>

                                </div>
                            ))}
                            <button
                                type="button"
                                className="add-btn"
                                onClick={() =>
                                    setAddSlots((prev) => [
                                        ...prev,
                                        Date.now()
                                    ])
                                }
                            >
                                +
                            </button>
                        </div>
                
                    <div className="buttons">
                        <button onClick={handleSubmitMangUsers}> Confirm </button>
                        <button onClick={() => setShowPopupMangUsers(false)}> Cancel </button>
                    </div>
                </div>
            </div>
        )}

        {/* Comments */}
        <div>
            <h3>Comments</h3>

            {comments.length === 0 ? (
                <div>
                    <p>No comments.</p>
                </div>
            ) : (
                <div>
                    {comments.results.map((c) => (
                        <div key={c.id} style={{ marginBottom: "10px" }}>
                            <strong>
                                {c.user?.first_name} {c.user?.last_name}
                            </strong>
                            : {c.comment}
                        </div>
                    ))}
                </div>
            )}
        
            <div style={{ marginTop: "1rem" }}>
                <textarea
                    placeholder="Write a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={3}
                    style={{ width: "100%" }}
                />

            <button onClick={handleAddComment}>
                Add Comment
            </button>
        </div>
      </div>
    </div>
  )
}

export default TaskPage