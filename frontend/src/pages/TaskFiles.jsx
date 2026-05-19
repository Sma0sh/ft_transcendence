import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getAuthHeaders } from '../services/api.service'

function TaskFilesPage() {
    const { taskid } = useParams()
    const navigate = useNavigate()
    const [files, setFiles] = useState([])
    const [selectedFile, setSelectedFile] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const loadFiles = async () => {
        setLoading(true)
        setError('')

        try {
            const response = await fetch(
                `/api/task-files/?task=${taskid}`,
                {
                    method: 'GET',
                    headers: getAuthHeaders(),
                }
            )

            const data = await response.json()

            setFiles(
                Array.isArray(data)
                    ? data
                    : (data.results ?? [])
            )
        } catch (err) {
            console.error(err)
            setError('Failed to load task files')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadFiles()
    }, [taskid])

    const handleUpload = async (e) => {
        e.preventDefault()

        if (!selectedFile) {
            setError('Please select a file')
            return
        }

        try {
            setError('')
            setUploading(true)
            const formData = new FormData()

            formData.append('file', selectedFile)
            formData.append('task', taskid)

            const response = await fetch(
                '/api/task-files/',
                {
                    method: 'POST',
                    headers: getAuthHeaders(true),
                    body: formData,
                }
            )

            const data = await response.json()

            if (response.ok) {
                setSelectedFile(null)

                // reset input visually
                document.getElementById('task-file-input').value = ''

                await loadFiles()
            } else {
                setError(
                    data?.detail ||
                    JSON.stringify(data)
                )
            }
        } catch (err) {
            console.error(err)
            setError('Upload failed')
        } finally {
            setUploading(false)
        }
    }

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Delete file?'
        )

        if (!confirmed) return

        try {
            const response = await fetch(
                `/api/task-files/${id}/`,
                {
                    method: 'DELETE',
                    headers: getAuthHeaders(),
                }
            )

            if (response.ok) {
                setFiles(prev =>
                    prev.filter(f => f.id !== id)
                )
            } else {
                setError('Delete failed')
            }
        } catch (err) {
            console.error(err)
            setError('Delete failed')
        }
    }

    return (
        <div>
            <button onClick={() => navigate(`/tasks/${taskid}`)}>Back</button>
            <h1>Task Files</h1>

            {error && (
                <p style={{ color: 'red' }}>
                    {error}
                </p>
            )}

            <form onSubmit={handleUpload}>
                <input
                    id="task-file-input"
                    type="file"
                    accept="
                        .doc,
                        .docx,
                        .pdf,
                        .rar,
                        .zip,
                        .xlsx,
                        .png,
                        .jpeg,
                        .jpg,
                        .txt
                    "
                    onChange={(e) =>
                        setSelectedFile(
                            e.target.files[0]
                        )
                    }
                />

                <button type="submit" disabled={uploading}>
                    {uploading ? 'Uploading...' : 'Upload'}
                </button>
            </form>

            {loading ? (
                <p>Loading...</p>
            ) : (
                <>
                    {files.length === 0 && (
                        <p>
                            No files uploaded yet.
                        </p>
                    )}

                    <ul>
                        {files.map(file => (
                            <li key={file.id}>
                                <a
                                    href={file.file}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {file.original_name}
                                </a>

                                {' '}
                                <small>
                                    uploaded by{' '}
                                    {file.uploaded_by?.first_name}
                                    {' '}
                                    {file.uploaded_by?.last_name}
                                </small>

                                {' '}

                                <button
                                    onClick={() =>
                                        handleDelete(file.id)
                                    }
                                >
                                    Delete
                                </button>
                            </li>
                        ))}
                    </ul>
                </>
            )}
            {uploading && (
                <div
                    style={{
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'center',
                        marginTop: '15px',
                    }}
                >
                    <div
                        style={{
                            width: '300px',
                            height: '10px',
                            backgroundColor: '#ddd',
                            borderRadius: '8px',
                            overflow: 'hidden',
                        }}
                    >
                        <div
                            style={{
                                width: '100%',
                                height: '100%',
                                backgroundColor: '#4caf50',
                                animation: 'loadingBar 1s linear infinite',
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    )
}

const styles = `
@keyframes loadingBar {
    0% {
        transform: translateX(-100%);
    }
    100% {
        transform: translateX(100%);
    }
}
`

export default TaskFilesPage