import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getAuthHeaders } from '../services/api.service'
import { validateFileSize, validateFileType, ALLOWED_FILE_EXTENSIONS, LIMITS } from '../utils/validation'
import AppLayout from '../components/layout/app/App_layout'
import { getWorkspaceById } from '../services/api.service'
import Button from '../components/layout/btn/Button'
import FieldError, { inputErrorClass } from '../components/layout/form/FieldError'

function WorkspaceFilesPage({ user, onLogout }) {
    const { workspaceid } = useParams()
    const navigate = useNavigate()
    const [files, setFiles] = useState([])
    const [uploading, setUploading] = useState(false)
    const [selectedFile, setSelectedFile] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [errors, setErrors] = useState({})

    const loadFiles = async () => {
        setLoading(true)
        setError('')
        setErrors({})
        try {
            const response = await fetch(`/api/workspace-files/?workspace=${workspaceid}`, {
                method: 'GET',
                headers: getAuthHeaders(),
            })
            const data = await response.json()
            setFiles(Array.isArray(data) ? data : (data.results ?? []))
        } catch {
            setError('Failed to load files')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        const initialize = async () => {
            try {
                await getWorkspaceById(workspaceid)
                await loadFiles()
            } catch (error) {
                if (error.status === 404) {
                    navigate('/404', { replace: true })
                } else {
                    setError('Failed to load files')
                }
            }
        }

        initialize()
    }, [workspaceid, navigate])

    const handleUpload = async (e) => {
        e.preventDefault()
        setErrors({})
        if (!selectedFile) {
            setErrors({ file: ['Please select a file'] })
            return
        }
        const sizeErr = validateFileSize(selectedFile)
        if (sizeErr) { setErrors({ file: [sizeErr] }); return }
        const typeErr = validateFileType(selectedFile)
        if (typeErr) { setErrors({ file: [typeErr] }); return }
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
            if (response.status === 413) {
                setErrors({ file: [`File must be under ${LIMITS.FILE_MAX_MB}MB`] })
                return
            }
            const data = await response.json()
            if (response.ok) {
                setSelectedFile(null)
                document.getElementById('workspace-file-input').value = ''
                await loadFiles()
            } else {
                setError(typeof data?.detail === 'string' ? data.detail : 'Upload failed')
            }
        } catch {
            setError('Upload failed')
        } finally {
            setUploading(false)
        }
    }

    const handleDelete = async (id) => {
        const confirmed = window.confirm('Delete file?')
        if (!confirmed) return
        try {
            const response = await fetch(`/api/workspace-files/${id}/`, {
                method: 'DELETE',
                headers: getAuthHeaders(),
            })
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
        <AppLayout user={user} onLogout={onLogout}>
            <div className="flex flex-col gap-8 max-w-auto">

                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold text-white">Workspace Files</h1>
                    <Button variant="outline" action={() => navigate(`/workspaces/${workspaceid}`)}>Back</Button>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                        {error}
                    </div>
                )}

                <form onSubmit={handleUpload} className="flex items-start gap-3">
                    <div className="flex flex-col gap-1.5">
                        <input
                            id="workspace-file-input"
                            type="file"
                            accept={ALLOWED_FILE_EXTENSIONS}
                            onChange={(e) => {
                                setSelectedFile(e.target.files[0])
                                setErrors({})
                            }}
                            className={`text-sm text-gray-400 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border file:border-white/30 file:text-sm file:text-white file:bg-transparent file:cursor-pointer hover:file:bg-white/10 transition-colors ${inputErrorClass(errors, 'file')}`}
                        />
                        <FieldError errors={errors} field="file" />
                    </div>
                    <Button type="submit" variant="outline" disabled={uploading}>
                        {uploading ? 'Uploading...' : 'Upload'}
                    </Button>
                </form>

                {uploading && (
                    <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-white/40 animate-pulse rounded-full" />
                    </div>
                )}

                {!loading && (
                    <div className="flex flex-col gap-1">
                        {files.length === 0 ? (
                            <p className="text-gray-600 text-sm">No files uploaded yet.</p>
                        ) : (
                            files.map(file => (
                                <div key={file.id} className="flex flex-col text-sm text-gray-300 bg-white/5 px-3 py-2 rounded-lg">
                                    <div className="flex items-center justify-between">
                                        <div className="flex flex-col gap-0.5">
                                            <a
                                                href={file.file}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="hover:text-white transition-colors"
                                            >
                                                {file.original_name}
                                            </a>
                                            <span className="text-gray-500 text-xs">
                                                uploaded by {file.uploaded_by?.first_name} {file.uploaded_by?.last_name}
                                            </span>
                                        </div>
                                        <Button variant="inline" action={() => handleDelete(file.id)}>Delete</Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    )
}

export default WorkspaceFilesPage
