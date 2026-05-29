import { useNavigate, useParams, Link } from 'react-router-dom'
import { getEnterpriseMembersByEnterpriseId, getSelfUser, getSelfUserCached, getUserContextLists, saveCachedUser } from '../services/api.service'
import { useState, useEffect } from 'react'
import AppLayout from '../components/layout/app/App_layout'
import Button from '../components/layout/btn/Button'

function EnterprisePage({ user, onLogout }) {
    const navigate = useNavigate()
    const { enterpriseid } = useParams()
    const [enterprise, setEnterprise] = useState(null)
    const [enterpriseMembers, setEnterpriseMembers] = useState([])
    const [enterpriseWorkspaces, setEnterpriseWorkspaces] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [code, setCode] = useState('')
    const [codeError, setCodeError] = useState('')
    const [codeLoading, setCodeLoading] = useState(false)
    const [copied, setCopied] = useState(false)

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
                const workspaces = (thisUser?.contextLists?.workspaces || []).filter(w => w.enterpriseId === eid)

                setEnterprise(enterpriseInfo || null)
                setEnterpriseWorkspaces(workspaces)

                const membersData = await getEnterpriseMembersByEnterpriseId(enterpriseid)
                setEnterpriseMembers(Array.isArray(membersData) ? membersData : [])
            } catch (err) {
                setError(err.message || 'Failed to load enterprise')
            } finally {
                setLoading(false)
            }
        }
        loadEnterprise()
    }, [])

    useEffect(() => {
        if (!loading && enterpriseMembers.length > 0 && !isAdmin) {
            navigate('/home', { replace: true })
        }
    }, [loading, enterpriseMembers, isAdmin])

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

    return (
        <AppLayout user={user} onLogout={onLogout}>
            <div className="flex flex-col gap-8 max-w-auto">

                {loading && <p className="text-gray-500 text-sm">Loading...</p>}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-lg">
                        {error}
                    </div>
                )}

                {!loading && !error && enterprise && (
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
                            <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">Members</h3>
                            <div className="flex flex-col gap-1">
                                {enterpriseMembers.length === 0 ? (
                                    <p className="text-gray-600 text-sm">No members</p>
                                ) : (
                                    enterpriseMembers.map(member => (
                                        <div key={member.id} className="flex items-center justify-between text-sm text-gray-300 bg-white/5 px-3 py-2 rounded-lg">
                                            <Link to={`/users/${member.user?.id}`} className="hover:text-white transition-colors">
                                                {[member.user?.first_name, member.user?.last_name].filter(Boolean).join(' ') || member.user?.email || '-'}
                                            </Link>
                                            <span className="text-gray-500 text-xs capitalize">{member.role}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">Workspaces</h3>
                            <div className="flex flex-col gap-1">
                                {enterpriseWorkspaces.length === 0 ? (
                                    <p className="text-gray-600 text-sm">No workspaces</p>
                                ) : (
                                    enterpriseWorkspaces.map(workspace => (
                                        <Link
                                            key={workspace.id}
                                            to={`/workspaces/${workspace.id}`}
                                            className="flex items-center text-sm text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-2 rounded-lg transition-colors"
                                        >
                                            {workspace.name}
                                        </Link>
                                    ))
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </AppLayout>
    )
}

export default EnterprisePage
