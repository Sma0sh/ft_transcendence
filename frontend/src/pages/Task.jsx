import { useNavigate, useParams, Link } from 'react-router-dom'
import { getTaskById, getToken, getCommentsByTaskId, getSelfUser, getProjectMembersByProjectId, getAuthHeaders, getSelfUserCached } from '../services/api.service'
import { useState, useEffect, useCallback, useRef } from 'react'
import { connectProjectSocket } from '../services/websocket.service'
import { validateName, validateDueDate, todayISO, LIMITS } from '../utils/validation'
import DateInput from '../components/layout/form/DateInput'
import { Popup } from '../components/layout/popup/Popup'
import AppLayout from '../components/layout/app/App_layout'
import Button from '../components/layout/btn/Button'
import Priority from '../components/layout/priority/Priority'
import FieldError, { inputErrorClass } from '../components/layout/form/FieldError'

function TaskPage({ user, onLogout }) {
    const navigate = useNavigate()
    const [task, setTask] = useState(null)
    const [taskMember, setTaskMember] = useState(null)
    const [error, setError] = useState('')
    const {taskid} = useParams()
    const [showPopupEditTask, setShowPopupEditTask] = useState(false)
    const [editTaskErrors, setEditTaskErrors] = useState({})
    const [formDataEditTask, setFormDataEditTask] = useState({
        id: taskid,
        name: "",
        description: "",
        status: "",
        priority: -1,
        dueDate: "",
    })
    const [showPopupMangUsers, setShowPopupMangUsers] = useState(false)
    const [manageUsersError, setManageUsersError] = useState('')
    const [allUsers, setAllUsers] = useState([])
    const [addSlots, setAddSlots] = useState([])
    const [comments, setComments] = useState([])
    const [newComment, setNewComment] = useState("")
    const [submittingComment, setSubmittingComment] = useState(false)
    const [commentError, setCommentError] = useState('')
    const navigatingRef = useRef(false)

    const toErrorMessage = (value, fallback = 'Something went wrong') => {
        if (typeof value === 'string') return value
        if (Array.isArray(value)) return value.join(', ')
        if (value && typeof value === 'object') {
            if (typeof value.error === 'string') return value.error
            if (typeof value.detail === 'string') return value.detail
            try { return JSON.stringify(value) } catch { return fallback }
        }
        return fallback
    }

    const loadComments = useCallback(async () => {
        const commentsData = await getCommentsByTaskId(taskid)
        setComments(commentsData)
    }, [taskid])

    const loadTaskData = useCallback(async () => {
        try {
            const taskData = await getTaskById(taskid)
            if (!taskData) {
                navigate('/404', { replace: true })
                return
            }
            const normalizedTask = Array.isArray(taskData) ? (taskData[0] || null) : taskData
            normalizedTask.created_at = normalizedTask.created_at.split('T')[0]
            setTask(normalizedTask)
            setTaskMember(normalizedTask?.assigned_to)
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
        } catch (err) {
            if (err.message?.includes('404')) {
                navigate('/404', { replace: true })
                return null
            }
            throw err
        }
    }, [taskid])

    const handleAddComment = async (e) => {
        e.preventDefault()
        const commentErr = validateName(newComment, 'Comment', LIMITS.TASK_COMMENT_MAX)
        if (commentErr) { setCommentError(commentErr); return }
        setSubmittingComment(true)
        setCommentError('')
        try {
            await getSelfUser()
            const response = await fetch('/api/newComment/', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ taskId: taskid, comment: newComment })
            })
            const data = await response.json()
            if (response.ok) {
                setNewComment('')
                await loadComments()
            } else {
                setCommentError(toErrorMessage(data, 'Failed to add comment'))
            }
        } catch {
            setCommentError('Network error - is backend running?')
        } finally {
            setSubmittingComment(false)
        }
    }

    function handleChangeEditTask(e) {
        const { name, value } = e.target
        setFormDataEditTask({ ...formDataEditTask, [name]: value })
    }

    const handleSubmitEditTask = async (e) => {
        e.preventDefault()
        setEditTaskErrors({})

        const nameErr = validateName(formDataEditTask.name, 'Task name', LIMITS.TASK_NAME_MAX)
        if (nameErr) { setEditTaskErrors({ name: [nameErr] }); return }

        const dueDateErr = formDataEditTask.dueDate !== task?.due_date
            ? validateDueDate(formDataEditTask.dueDate)
            : null
        if (dueDateErr) { setEditTaskErrors({ general: [dueDateErr] }); return }

        try {
            const response = await fetch('/api/taskEdit/', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(formDataEditTask)
            })
            const data = await response.json()
            if (response.ok) {
                setShowPopupEditTask(false)
                setTask(prev => ({
                    ...prev,
                    name: formDataEditTask.name,
                    description: formDataEditTask.description,
                    status: formDataEditTask.status,
                    priority: Number(formDataEditTask.priority),
                    due_date: formDataEditTask.dueDate,
                }))
            } else {
                setEditTaskErrors({ general: [toErrorMessage(data, 'Failed to edit task')] })
            }
        } catch {
            setEditTaskErrors({ general: ['Network error - is backend running?'] })
        }
    }

    const handleSubmitMangUsers = async (e) => {
        e.preventDefault()
        setManageUsersError('')
        try {
            const response = await fetch('/api/userManage/', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ id: taskid, taskMemberId: taskMember?.id ?? null })
            })
            const data = await response.json()
            if (response.ok) {
                setShowPopupMangUsers(false)
                setAddSlots([])
                setTask(prev => ({ ...prev, assigned_to: taskMember ? [taskMember] : [] }))
            } else {
                setManageUsersError(toErrorMessage(data, 'Failed to manage users'))
            }
        } catch {
            setManageUsersError('Network error - is backend running?')
        }
    }

    const deleteTask = async () => {
        const confirmed = window.confirm('Delete this task permanently?')
        if (!confirmed) return
        setError('')
        navigatingRef.current = true
        try {
            const token = getToken()
            const response = await fetch(`/api/tasks/${taskid}/`, {
                method: 'DELETE',
                headers: { "Authorization": `Bearer ${token}` },
            })
            if (response.ok) {
                await getSelfUserCached(true)
                navigate('/tasks/', { replace: true })
            } else {
                navigatingRef.current = false
                let errorMessage = 'Failed to delete'
                try {
                    const data = await response.json()
                    errorMessage = toErrorMessage(data, errorMessage)
                } catch {
                    // Keep fallback message when the error payload is not valid JSON.
                }
                setError(errorMessage)
            }
        } catch {
            navigatingRef.current = false
            setError('Network error - is backend running?')
        }
    }

    useEffect(() => {
        const loadTask = async () => {
            try {
                const taskData = await getTaskById(taskid)
                const normalizedTask = Array.isArray(taskData) ? (taskData[0] || null) : taskData
                setTask(normalizedTask)
                setTaskMember(Array.isArray(normalizedTask?.assigned_to) ? (normalizedTask.assigned_to[0] || null) : (normalizedTask?.assigned_to || null))
                setFormDataEditTask({
                    id: normalizedTask?.id,
                    name: normalizedTask?.name || "",
                    description: normalizedTask?.description || "",
                    status: normalizedTask?.status || "todo",
                    priority: normalizedTask?.priority ?? 0,
                    dueDate: normalizedTask?.due_date || "",
                })
                const usersData = await getProjectMembersByProjectId(normalizedTask?.project?.id)
                setAllUsers(usersData.map((item) => item.user))
                const commentsData = await getCommentsByTaskId(taskid)
                setComments(commentsData)
            } catch (err) {
                if (err.message?.includes('404')) {
                    navigate('/404', { replace: true })
                    return
                }
            }
        }
        loadTask()
    }, [taskid, loadTaskData])

    useEffect(() => {
        if (!task?.project?.id) return undefined
        if (!getToken()) return undefined
        const socket = connectProjectSocket({
            projectId: task.project.id,
            onMessage: async (message) => {
                if (navigatingRef.current) return
                const changedTaskId = message?.task?.id || message?.comment?.task_id
                if (String(changedTaskId) !== String(taskid)) return
                if (message?.type === 'task.deleted') {
                    navigatingRef.current = true
                    navigate('/tasks/', { replace: true })
                    return
                }
                try {
                    if (message.type?.startsWith('comment.')) {
                        await loadComments()
                    } else {
                        await loadTaskData()
                    }
                } catch (err) {
                    if (err.message?.includes('404')) {
                        navigate('/404', { replace: true })
                        return
                    }
                }
            },
            onError: (event) => { },
        })
        return () => { if (socket) socket.close() }
    }, [task?.project?.id, taskid, loadTaskData, loadComments])

    const commentList = Array.isArray(comments) ? comments : (comments?.results || [])

    return (
        <AppLayout user={user} onLogout={onLogout}>
            <div className="flex flex-col gap-8 max-w-auto">

                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                        {error}
                    </div>
                )}

                {!error && task && (
                    <>
                        <div className="flex items-center justify-between">
                            <h1 className="text-2xl font-semibold text-white">{task.name}</h1>
                            <div className="flex gap-2">
                                <Button variant="outline" action={() => navigate(`/tasks/${task.id}/files`)}>Files</Button>
                                <Button variant="outline" action={() => setShowPopupEditTask(true)}>Edit</Button>
                                <Button variant="outline" action={() => setShowPopupMangUsers(true)}>Users</Button>
                                <Button variant="outline" action={() => deleteTask()}>Delete</Button>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <div className="flex gap-6 text-sm">
                                <span className="text-gray-400">
                                    Project: <Link to={`/projects/${task.project?.id}`} className="text-gray-300 hover:text-white transition-colors">{task.project?.name || '-'}</Link>
                                </span>
                            <span className="text-gray-400">
                                Created by:{' '}
                                {task.created_by?.id ? (
                                    <Link
                                        to={`/users/${task.created_by.id}`}
                                        className="text-gray-300 hover:text-white transition-colors"
                                    >
                                        {[task.created_by.first_name, task.created_by.last_name].filter(Boolean).join(' ') || '-'}
                                    </Link>
                                ) : (
                                    <span className="text-gray-300">-</span>
                                )}
                            </span>
                            </div>
                            <div className="flex gap-6 text-sm text-gray-400 items-center">
                                <span>Created: {task.created_at ? String(task.created_at).slice(0, 10) : '-'}</span>
                                <span>Due: {task.due_date || 'to be defined'}</span>
                                <span>Status: {task.status || '-'}</span>
                                <Priority priority={task.priority} />
                            </div>
                            {task.description && (
                                <p className="text-sm text-gray-400 whitespace-pre-wrap break-words">{task.description}</p>
                            )}
                        </div>

                        <div>
                            <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">Assigned to</h3>
                            <div className="flex flex-col gap-1">
                                {!task.assigned_to?.length ? (
                                    <p className="text-gray-600 text-sm">No assignees</p>
                                ) : (
                                    task.assigned_to.map(obj => (
                                        <div key={obj.id} className="text-sm text-gray-300 bg-white/5 px-3 py-2 rounded-lg">
                                            <Link to={`/users/${obj.id}`} className="hover:text-white transition-colors">
                                                {[obj.first_name, obj.last_name].filter(Boolean).join(' ') || obj.email || '-'}
                                            </Link>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">Comments</h3>
                            <div className="flex flex-col gap-2 mb-4">
                                {commentList.length === 0 ? (
                                    <p className="text-gray-600 text-sm">No comments.</p>
                                ) : (
                                    commentList.map((c) => (
                                        <div key={c.id} className="text-sm text-gray-300 bg-white/5 px-3 py-2 rounded-lg break-words">
                                            <span className="font-mono font-bold text-gray-400">{c.user?.first_name} {c.user?.last_name} </span>
                                            {c.comment}
                                        </div>
                                    ))
                                )}
                            </div>
                            <form onSubmit={handleAddComment} className="flex flex-col gap-2">
                                <textarea
                                    placeholder="Write a comment..."
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    rows={3}
                                    className={`form-field resize-none`}
                                />
                                {commentError && (
                                    <p className="text-red-400 text-sm">{commentError}</p>
                                )}
                                <div className="flex gap-2">
                                    <Button type="submit" variant="submit" disabled={submittingComment}>
                                    {submittingComment ? 'Adding...' : 'Add Comment'}
                                </Button>
                                </div>
                            </form>
                        </div>
                    </>
                )}
            </div>

            <Popup trigger={showPopupEditTask} setTrigger={setShowPopupEditTask} title="Edit Task">
                <form onSubmit={handleSubmitEditTask} className="flex flex-col gap-3">
                    {editTaskErrors.general && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                            {Array.isArray(editTaskErrors.general) ? editTaskErrors.general.join('. ') : editTaskErrors.general}
                        </div>
                    )}
                    <input
                        type="text"
                        name="name"
                        placeholder="Name"
                        value={formDataEditTask.name}
                        onChange={handleChangeEditTask}
                        className={`form-field ${inputErrorClass(editTaskErrors, 'name')}`}
                    />
                    <FieldError errors={editTaskErrors} field="name" />
                    <textarea
                        name="description"
                        placeholder="Description"
                        value={formDataEditTask.description}
                        onChange={handleChangeEditTask}
                        rows={3}
                        className={`form-field resize-none`}
                    />
                    <select name="status" value={formDataEditTask.status} onChange={handleChangeEditTask} className="form-field">
                        <option value="todo" className="bg-[#0f1623]">To Do</option>
                        <option value="in_progress" className="bg-[#0f1623]">In Progress</option>
                        <option value="done" className="bg-[#0f1623]">Done</option>
                    </select>
                    <select name="priority" value={formDataEditTask.priority} onChange={handleChangeEditTask} required className="form-field">
                        <option value="0" className="bg-[#0f1623]">Select priority</option>
                        <option value="1" className="bg-[#0f1623]">High</option>
                        <option value="2" className="bg-[#0f1623]">Medium</option>
                        <option value="3" className="bg-[#0f1623]">Low</option>
                    </select>
                    <DateInput
                        name="dueDate"
                        min={todayISO()}
                        value={formDataEditTask.dueDate}
                        onChange={handleChangeEditTask}
                        className="form-field"
                    />
                    <div className="flex gap-2 mt-2">
                        <Button type="submit" variant="submit">Save</Button>
                    </div>
                </form>
            </Popup>

            <Popup trigger={showPopupMangUsers} setTrigger={setShowPopupMangUsers} title="Manage Users">
                <form onSubmit={handleSubmitMangUsers} className="flex flex-col gap-3">
                    {manageUsersError && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                            {manageUsersError}
                        </div>
                    )}
                    <div className="flex flex-col gap-1">
                        {!taskMember ? (
                            <p className="text-gray-600 text-sm">No assignee</p>
                        ) : (
                            <div className="flex items-center justify-between text-sm text-gray-300 bg-white/5 px-3 py-2 rounded-lg">
                                <span>{[taskMember.first_name, taskMember.last_name].filter(Boolean).join(' ') || taskMember.email}</span>
                                <Button
                                    type="button"
                                    variant="inline"
                                    action={() => setTaskMember(null)}
                                >
                                    Remove
                                </Button>
                            </div>
                        )}
                        {addSlots.map((slotId) => (
                            <div key={slotId}>
                                <select
                                    autoFocus
                                    className="form-field"
                                    onChange={(e) => {
                                        const selected = allUsers.find((u) => u.id === parseInt(e.target.value))
                                        if (!selected) return
                                        setTaskMember(selected)
                                        setAddSlots((prev) => prev.filter((id) => id !== slotId))
                                    }}
                                >
                                    <option value="" className="bg-[#0f1623]">Select user</option>
                                    {allUsers
                                        .filter((u) => !taskMember || taskMember.id !== u.id)
                                        .map((u) => (
                                            <option key={u.id} value={u.id} className="bg-[#0f1623]">
                                                {u.first_name} {u.last_name}
                                            </option>
                                        ))}
                                </select>
                            </div>
                        ))}
                        <Button
                            type="button"
                                variant="outline"
                                disabled={addSlots.length > 0}
                                action={() => {
                                    if (addSlots.length === 0) {
                                        setAddSlots([Date.now()])
                                    }
                                }}
                        >{!taskMember ? 'Add user' : 'Replace user'}
                        </Button>
                    </div>
                    <div className="flex gap-2 mt-2">
                        <Button type="submit" variant="submit">
                            Confirm
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            action={() => {
                                setTaskMember(
                                    Array.isArray(task?.assigned_to)
                                        ? (task.assigned_to[0] || null)
                                        : (task?.assigned_to || null)
                                )
                                setShowPopupMangUsers(false)
                                setAddSlots([])
                                setManageUsersError('')
                            }}
                        >
                            Cancel
                        </Button>
                    </div>
                </form>
            </Popup>
        </AppLayout>
    )
}

export default TaskPage
