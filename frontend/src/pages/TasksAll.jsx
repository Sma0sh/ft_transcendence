import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSelfUserCached, getUserContextLists, saveCachedUser, getTasks, getAuthHeaders, getProjectTasksByProjectID } from '../services/api.service'
import { validateName, LIMITS } from '../utils/validation'
import { Popup } from '../components/layout/popup/Popup'
import Button from '../components/layout/btn/Button'
import AppLayout from '../components/layout/app/App_layout';
import Priority from '../components/layout/priority/Priority';
import FieldError, { inputErrorClass } from '../components/layout/form/FieldError'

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

function AllTasksPage({ user, onLogout, membershipVersion = 0 }) {
    const [profileUser, setProfileUser] = useState(null)
    const [tasksList, setTasksList] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [buttonPopup, setButtonPopup] = useState(false)
    const [errorPop, setErrorPop] = useState('')
    const [errorsPop, setErrorsPop] = useState({})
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

                const tasksPerProject = await Promise.all(
                    projects.map(p => getProjectTasksByProjectID(p.id))
                )
    
                const allTasks = tasksPerProject.flat()
                const uniqueTasks = [...new Map(allTasks.map(task => [task.id, task])).entries()].map(([, task]) => task)
                setTasksList(uniqueTasks)

                setProfileUser(thisUser)
            } catch (err) {
                setError(err.message || 'Failed to load user')
            } finally {
                setLoading(false)
            }
        }
        loadUser()
    }, [membershipVersion])

    function handleChangeAddTask(e) {
        const { name, value } = e.target
        setFormDataAddTask({ ...formDataAddTask, [name]: value })
    }

    const handleSubmitAddTask = async (e) => {
        e.preventDefault()
        setLoading(true)
        setErrorPop('')
        setErrorsPop({})

        const nameErr = validateName(formDataAddTask.name, 'Task name', LIMITS.TASK_NAME_MAX)
        if (nameErr) { setErrorsPop({ name: [nameErr] }); setLoading(false); return }

        try {
            const payload = {
                ...formDataAddTask,
                priority: Number(formDataAddTask.priority),
            }
            const response = await fetch('/api/taskCreate/', {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(payload)
            })

            const data = await response.json()

            if (response.ok) {
                setButtonPopup(false)
                const updatedTasks = await getProjectTasksByProjectID(formDataAddTask.project_id)
                setTasksList(prev => {
                    const otherTasks = prev.filter(t => t.project?.id !== formDataAddTask.project_id)
                    const merged = [...otherTasks, ...updatedTasks]
                    return [...new Map(merged.map(task => [task.id, task])).entries()].map(([, task]) => task)
                })
                //const allVisibleTasks = await getTasks()
                //setTasksList(Array.isArray(allVisibleTasks) ? allVisibleTasks : [])
            } else {
                setErrorPop(normalizeErrorMessage(data))
            }
        } catch {
            setErrorPop('Network error - is backend running?')
        } finally {
            setLoading(false)
        }
    }

    const canAddtask = (profileUser?.contextLists?.projects || []).filter((
        obj) => obj?.id && obj.role )

    return (
    <>
        <AppLayout user={user} onLogout={onLogout}>
            <div className="flex flex-col gap-8 max-w-auto">
                
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold text-white">Tasks</h1>
                    { canAddtask.length > 0 && <Button action={() => setButtonPopup(true)} variant="outline" type="button">Add task</Button>}
                </div>

                {error &&
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                    <p style={{ color: 'red' }}>Error: {error}</p>
                </div>
                }
                {!loading && !error && (
                    tasksList.length === 0 ? (
                        <p className="text-gray-600 text-sm">No tasks yet.</p>
                        ) : (
                        <div className="flex flex-col gap-2 mt-6">
                            {tasksList.map((obj) => (
                                    <Link
                                    key={obj.id}
                                    to={`/tasks/${obj.id}`}
                                    className="flex items-center justify-between text-sm text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-2 rounded-lg transition-colors"
                                    >
                                        <span>{obj.name}</span>
                                        <Priority priority={obj.priority} />
                                    </Link>
                            ))}
                        </div>
                    )
                )}
                
                <Popup trigger={buttonPopup} setTrigger={setButtonPopup} title="Create Task">

                    <form onSubmit={handleSubmitAddTask} className="flex flex-col gap-3">
                        {errorPop && (
                            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                                {errorPop}
                            </div>
                        )}

                        <input
                            type="text"
                            name="name"
                            placeholder="Task name"
                            value={formDataAddTask.name}
                            onChange={handleChangeAddTask}
                            required
                            className={`bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors ${inputErrorClass(errorsPop, 'name')}`}
                        />
                        <FieldError errors={errorsPop} field="name" />

                        <select
                            name="project_id"
                            value={formDataAddTask.project_id}
                            onChange={handleChangeAddTask}
                            required
                            className="bg-white/5 border border-white/10 text-white px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors"
                        >
                            <option value="" className="bg-[#0f1623]">Select project</option>
                            {availableProjectsToAdd.map((obj) => (
                                <option key={obj.id} value={obj.id} className="bg-[#0f1623]">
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
                            rows={3}
                            className="bg-white/5 border border-white/10 text-white placeholder-gray-500 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors resize-none"
                        />

                        <select
                            name="priority"
                            value={formDataAddTask.priority}
                            onChange={handleChangeAddTask}
                            required
                            className="bg-white/5 border border-white/10 text-white px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors"
                        >
                            <option value="0" className="bg-[#0f1623]">Select priority</option>
                            <option value="1" className="bg-[#0f1623]">High</option>
                            <option value="2" className="bg-[#0f1623]">Medium</option>
                            <option value="3" className="bg-[#0f1623]">Low</option>
                        </select>

                        <input
                            type="date"
                            name="dueDate"
                            value={formDataAddTask.dueDate}
                            onChange={handleChangeAddTask}
                            required
                            className="bg-white/5 border border-white/10 text-white px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-white/30 transition-colors"
                        />

                        <div className="flex gap-2 mt-2">
                            <Button type="submit" variant="submit">Add</Button>
                        </div>
                    </form>
                </Popup>

            </div>
        </AppLayout>
    </>
    )
}

export default AllTasksPage