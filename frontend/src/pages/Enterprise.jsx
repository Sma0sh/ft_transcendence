import { useParams, Link, useNavigate } from 'react-router-dom'
import { getEnterpriseMembersByEnterpriseId, getSelfUser, getSelfUserCached, getUserContextLists, saveCachedUser, getAuthHeaders } from '../services/api.service'
import { useState, useEffect } from 'react'
import AppLayout from '../components/layout/app/App_layout'
import Button from '../components/layout/btn/Button'

function EnterprisePage({ user, onLogout }) {
    const { enterpriseid } = useParams()
    const navigate = useNavigate()
    const [enterprise, setEnterprise] = useState(null)
    const [enterpriseMembers, setEnterpriseMembers] = useState([])
    const [error, setError] = useState('')
    const [code, setCode] = useState('')
    const [codeError, setCodeError] = useState('')
    const [codeLoading, setCodeLoading] = useState(false)
    const [copied, setCopied] = useState(false)
    const [pendingRoles, setPendingRoles] = useState({})

    const currentUser = JSON.parse(localStorage.getItem('user') || 'null')
    const currentMember = enterpriseMembers.find(m => m.user?.id === currentUser?.id)
    const isAdmin = currentMember?.role === 'admin'
    
    useEffect(() => {
        const loadEnterprise = async () => {
            try {
                let thisUser = await getSelfUserCached()
                thisUser = Array.isArray(thisUser) ? (thisUser[0] || null) : thisUser

                if (thisUser && !thisUser.contextLists) {
                    const lists = await getUserContextLists(thisUser.id)
                    thisUser = { ...thisUser, contextLists: lists }
                    saveCachedUser(thisUser)
                    localStorage.setItem('user', JSON.stringify(thisUser))
                }

                const eid = parseInt(enterpriseid)
                const enterpriseInfo = (thisUser?.contextLists?.enterprises || []).find(e => e.id === eid)

                if (!enterpriseInfo) {
                    navigate('/404', { replace: true })
                    return
                }

                setEnterprise(enterpriseInfo || null)

                const membersData = await getEnterpriseMembersByEnterpriseId(enterpriseid)
                setEnterpriseMembers(Array.isArray(membersData) ? membersData : [])
            } catch (err) {
                if (err.status === 404) {
                    navigate('/404', { replace: true })
                    return
                }
            }
        }
        loadEnterprise()
    }, [])

    const handleInviteToken = async () => {
        setCodeError('')
        setCode('')
        setCodeLoading(true)
        try {
            const selfUser = await getSelfUser()
            const response = await fetch('/api/invCodeCreate/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: enterprise.name, email: selfUser.email })
            })
            const data = await response.json()
            if (response.ok) {
                setCode(data.inv_code)
            } else {
                setCodeError(data.error || 'Failed to generate invite code')
            }
        } catch {
            setCodeError('Network error - is backend running?')
        } finally {
            setCodeLoading(false)
        }
    }

    const handleCopy = () => {
        navigator.clipboard.writeText(code)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const handleRoleChange = (memberId, newRole) => {
        setPendingRoles(prev => ({ ...prev, [memberId]: newRole }))
    }

    const handleRoleSave = async (memberId) => {
        const newRole = pendingRoles[memberId]
        if (!newRole) return
        try {
            const response = await fetch(`/api/enterprise_members/${memberId}/`, {
                method: 'PATCH',
                headers: getAuthHeaders(),
                body: JSON.stringify({ role: newRole })
            })
            if (response.ok) {
                setEnterpriseMembers(prev =>
                    prev.map(m => m.id === memberId ? { ...m, role: newRole } : m)
                )
                setPendingRoles(prev => { const n = { ...prev }; delete n[memberId]; return n })
            }
        } catch { /* silent */ }
    }

    const handleRemoveMember = async (memberId) => {
        if (!confirm('Remove this member from the enterprise?')) return
        try {
            const response = await fetch(`/api/enterprise_members/${memberId}/`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            })
            if (response.ok || response.status === 204) {
                setEnterpriseMembers(prev => prev.filter(m => m.id !== memberId))
            }
        } catch { /* silent */ }
    }

    return (
        <AppLayout user={user} onLogout={onLogout}>
            <div className="flex flex-col gap-8 max-w-auto">

                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                        {error}
                    </div>
                )}

                {!error && enterprise && (
                    <>
                        <div className="flex items-center justify-between">
                            <h1 className="text-2xl font-semibold text-white">{enterprise.name}</h1>
                            {isAdmin && (
                                <Button
                                    variant="outline"
                                    action={handleInviteToken}
                                    disabled={codeLoading}
                                >
                                    {codeLoading ? 'Generating…' : 'Generate invite code'}
                                </Button>
                            )}
                        </div>

                        {codeError && (
                            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                                {codeError}
                            </div>
                        )}

                        {code && (
                            <div className="bg-white/5 border border-white/10 rounded-xl px-5 py-4 flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1">Invite code — valid for 6 hours</p>
                                    <p className="text-white font-mono text-lg tracking-widest">{code}</p>
                                </div>
                                <Button variant="outline" action={handleCopy}>
                                    {copied ? 'Copied!' : 'Copy'}
                                </Button>
                            </div>
                        )}

                        <div>
                            <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-4">Members</h3>
                            {enterpriseMembers.length === 0 ? (
                                <p className="text-gray-600 text-sm">No members</p>
                            ) : (
                                <div className="flex flex-col gap-3">
                                    {enterpriseMembers.map(member => {
                                        const name = [member.user?.first_name, member.user?.last_name].filter(Boolean).join(' ') || member.user?.email || '-'
                                        const initials = [member.user?.first_name?.[0], member.user?.last_name?.[0]].filter(Boolean).join('').toUpperCase() || '?'
                                        const isSelf = member.user?.id === currentUser?.id
                                        const picture = member.user?.profile_picture
                                        return (
                                            <div key={member.id} className="flex items-center gap-4 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                                                <Link
                                                    to={isSelf ? '/profile' : `/users/${member.user?.id}`}
                                                    className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white text-sm font-medium select-none shrink-0 overflow-hidden"
                                                >
                                                    {picture
                                                        ? <img src={picture} alt={name} className="w-full h-full object-cover" />
                                                        : initials}
                                                </Link>
                                                <div className="flex-1 min-w-0">
                                                    <Link
                                                        to={isSelf ? '/profile' : `/users/${member.user?.id}`}
                                                        className="text-gray-200 text-sm font-medium hover:text-white truncate block"
                                                    >
                                                        {name}
                                                    </Link>
                                                    <span className="text-gray-500 text-xs">{member.user?.email}</span>
                                                </div>
                                                {isAdmin && !isSelf ? (
                                                    <div className="flex items-center gap-2">
                                                        <select
                                                            value={pendingRoles[member.id] ?? member.role}
                                                            onChange={(e) => handleRoleChange(member.id, e.target.value)}
                                                            className="bg-slate-800 border border-slate-600 text-gray-300 text-xs rounded px-2 py-1 focus:outline-none focus:border-blue-500"
                                                        >
                                                            <option value="admin">Admin</option>
                                                            <option value="editor">Editor</option>
                                                            <option value="member">Member</option>
                                                        </select>
                                                        {pendingRoles[member.id] !== undefined && (
                                                            <button
                                                                onClick={() => handleRoleSave(member.id)}
                                                                className="text-blue-400 hover:text-blue-300 text-xs px-2 py-1 rounded hover:bg-blue-500/10 transition-colors"
                                                            >
                                                                Save
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => handleRemoveMember(member.id)}
                                                            className="text-red-400 hover:text-red-300 text-xs px-2 py-1 rounded hover:bg-red-500/10 transition-colors"
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className={`text-xs capitalize px-2 py-1 rounded ${member.role === 'admin' ? 'text-blue-400 bg-blue-500/10' : 'text-gray-500 bg-white/5'}`}>
                                                        {member.role}
                                                    </span>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </AppLayout>
    )
}

export default EnterprisePage
