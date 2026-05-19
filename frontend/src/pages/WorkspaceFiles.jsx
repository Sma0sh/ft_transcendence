import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getAuthHeaders } from '../services/api.service'

function WorkspaceFilesPage() {
    const { workspaceid } = useParams()
    const navigate = useNavigate()
    const [files, setFiles] = useState([])
    const [uploading, setUploading] = useState(false)
    const [selectedFile, setSelectedFile] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const loadFiles = async () => {
        setLoading(true)
        setError('')

        try {
            const response = await fetch(
                `/api/workspace-files/?workspace=${workspaceid}`,
                {
                    method: 'GET',
                    headers: getAuthHeaders(),
                }
            )

            const data = await response.json()

            setFiles(Array.isArray(data) ? data : (data.results ?? []))
        } catch {
            setError('Failed to load files')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadFiles()
    }, [workspaceid])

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
        formData.append('workspace', workspaceid)

        const response = await fetch('/api/workspace-files/', {
            method: 'POST',
            headers: getAuthHeaders(true),
            body: formData,
        })

        const data = await response.json()

        if (response.ok) {
            setSelectedFile(null)
            await loadFiles()
        } else {
            setError(JSON.stringify(data))
        }
        } catch (err) {
            console.error(err)
            setError('Upload failed')
        } finally {
            setUploading(false)
        }
}

    const handleDelete = async (id) => {
        const confirmed = window.confirm('Delete file?')

        if (!confirmed) return

        try {
            const response = await fetch(
                `/api/workspace-files/${id}/`,
                {
                    method: 'DELETE',
                    headers: getAuthHeaders(),
                }
            )

            if (response.ok) {
                setFiles(prev => prev.filter(f => f.id !== id))
            } else {
                setError('Delete failed')
            }
        } catch {
            setError('Delete failed')
        }
    }

    return (
        <div>
            <style>{styles}</style>
            <button onClick={() => navigate(`/workspaces/${workspaceid}`)}>Back</button>
            <h1>Workspace Files</h1>

            {error && <p>{error}</p>}

            <form onSubmit={handleUpload}>
                <input
                    type="file" accept=".doc, .docx, .pdf, .rar, .zip, .xlsx, .png, .jpeg"
                    onChange={(e) => setSelectedFile(e.target.files[0])}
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
                    <p>No files uploaded yet.</p>
                )}

                <ul>
                    {files.map(file => (
                        <li key={file.id}>
                            <a
                                href={`${file.file}`}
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

                            <button onClick={() => handleDelete(file.id)}>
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

export default WorkspaceFilesPage