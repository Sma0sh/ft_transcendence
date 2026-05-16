import { useNavigate } from 'react-router-dom'
import { getUserById, getValueFromLink } from '../services/api.service'
import '../index.css'

function Home({ user, onLogout }) {
	const navigate = useNavigate()

	const handleLogout = () => {
		onLogout()
		window.location.href = '/'
	}

	return (
		<>
			<div>
				<h1>Welcome to your home page</h1>
				{user && <p>Logged in as: <strong>{[user.first_name, user.last_name].filter(Boolean).join(' ') || user.email}</strong></p>}
				<button onClick={handleLogout}>Logout</button>
				<h2>What do you want to do:</h2>
				<button onClick={() => navigate('/profile')}>Go to Profile</button>
				<button onClick={() => navigate('/workspaces')}>Go to Workspaces</button>
				<button onClick={() => navigate('/projects')}>Go to Projects</button>
				<button onClick={() => navigate('/tasks')}>Go to tasks</button>
				<button onClick={() => navigate('/chat')}>Go to chat</button>
			</div>
		</>
	)
}

export default Home