import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { getWorkspaces } from '../services/api.service'
import '../index.css'

function Home({ user, onLogout }){
	const navigate = useNavigate()
	const [workspaces, setWorkspaces] = useState([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	const handleLogout = () => {
		onLogout()
		window.location.href = '/'
	}

	useEffect(() => {
		const loadWorkspaces = async () => {
			try {
				const data = await getWorkspaces()
				setWorkspaces(Array.isArray(data) ? data.filter((item) => item && item.id) : [])
			} catch (err) {
				setError(err.message || 'Failed to load workspaces')
			} finally {
				setLoading(false)
			}
		}

		loadWorkspaces()
	}, [])


	return (
		<>
      	<head>
        	<title>OL'7</title>
      	</head>
		<div>
			<h1>Welcome to your home page</h1>
			{user && <p>Logged in as: <strong>{[user.first_name, user.last_name].filter(Boolean).join(' ') || user.email}</strong></p>}
			<button onClick={handleLogout}>Logout</button>			
			<h2>Your Workspaces</h2>
			{loading && <p>Loading...</p>}
			{error && <p style={{ color: 'red' }}>Error: {error}</p>}
			{!loading && !error && (
				workspaces.length === 0 ? (
					<p>No workspaces available for this user.</p>
				) : (
				<ul>
					{workspaces.map((workspace) => (
						<li key={workspace.id}>{workspace.name}</li>
					))}
				</ul>
				)
			)}
      	</div>
		</>
	)
}

export default Home
