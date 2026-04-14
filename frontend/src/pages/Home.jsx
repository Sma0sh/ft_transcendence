import { useNavigate } from 'react-router-dom'
import '../index.css'

function Home({ user, onLogout }){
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
			<br></br>
			<button onClick={() => navigate('/tasks')}>My Tasks</button>
      	</div>
		</>
	)
}

export default Home