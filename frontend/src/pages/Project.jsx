import { useNavigate, useParams, Link } from 'react-router-dom'
import { getProjectById, getProjectMembersByProjectId, getProjectTasksByProjectID, getSelfUserCached } from '../services/api.service'
import { useState, useEffect } from 'react'
import { Popup } from '../components/layout/popup/Popup'

function ProjectPage() {
    const navigate = useNavigate()
    const [project, setProject] = useState(null)
    const [projectMembers, setProjectMembers] = useState([])
    const [projectTasks, setProjectTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const { projectid } = useParams()
    const [buttonPopup, setButtonPopup] = useState(false)
    const [errorPop, setErrorPop] = useState('')
    const [formDataAddTask, setFormDataAddTask] = useState({
        email: "",
        name: "",
        description: "",
        priority: 0,
        dueDate: "",
        project_id: projectid,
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
        const loadProject = async () => {
            try {
                const [projectData, projectMembers, projectTasks] = await Promise.all([
                    getProjectById(projectid),
                    getProjectMembersByProjectId(projectid),
                    getProjectTasksByProjectID(projectid)
                ])
                setProject(Array.isArray(projectData) ? (projectData[0] || null) : projectData)
                setProjectMembers(Array.isArray(projectMembers) ? projectMembers : [])
                setProjectTasks(Array.isArray(projectTasks) ? projectTasks : [])
            } catch (err) {
                setError(err.message || 'Failed to load Project')
            } finally {
                setLoading(false)
            }
        }
        loadProject()
    }, [])

  return (
    <div>
        <main>
        <button onClick={() => navigate('/home')}>Home</button>
        <button onClick={() => setButtonPopup(true)}>Add task</button>
        {loading && <p>Loading...</p>}
            {error && <p style={{ color: 'red' }}>Error: {error}</p>}
            {!loading && !error && (
                !project ? (
                    <p>No information about the Project.</p>
                ) : (
                    <>
                        <h1><strong>Project: </strong> {project.name || '-'}</h1>
                        <ul>
                            <li><strong>Project id:</strong> {project.id || '-'}</li>
                            <li><strong>Project workspace:</strong> <Link to={`/workspaces/${project.workspace?.id}`}>{project.workspace?.name || '-'}</Link></li>
                            <li><strong>Created by:</strong> {[project.owner?.first_name, project.owner?.last_name].filter(Boolean).join(' ') || project.owner?.email || '-'}</li>
                            <li><strong>Created at:</strong> {project.created_at || '-'} . <strong>Due date:</strong> {project.due_date || 'to be defined'}</li>
                            <li>
                                <strong>Project members:</strong>
                                {projectMembers.length > 0 ? (
                                    <ul>
                                        {projectMembers.map((member) => (
                                            <li key={member.id}> {/* TODO identify owner*/}
                                                <Link to={`/users/${member.user?.id}`}>{[member.user?.first_name, member.user?.last_name].filter(Boolean).join(' ') || member.user?.email || 'No visible member'}</Link>
                                            </li>
                                        ))}
                                    </ul>
                                ) : 'No visible members'}
                            </li>
                            <li>
                                <strong>Project tasks: </strong>
                                {projectTasks.length > 0 ? (
                                    <ul>
                                        {projectTasks.map((obj) => (
                                            <li key={obj.id}>
                                                <Link to={`/tasks/${obj.id}`}>{[obj.name] || 'Nameless tasks'}</Link>
                                            </li>
                                        ))}
                                    </ul>
                                ) : 'No visible tasks'}
                            </li>
                            <li> Project description: {project.description || 'No visible description'}</li>
                        </ul>
                    </>
      ))}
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
  )
}

export default ProjectPage