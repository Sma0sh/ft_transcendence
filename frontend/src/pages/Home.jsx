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
      	<head>
        	<title>OL'7</title>
      	</head>
		<div>
			<h1>Welcome to your home page</h1>
			{user && <p>Logged in as: <strong>{user.user}</strong></p>}
			<button onClick={handleLogout}>Logout</button>
		</div></>
	)
}

export default Home
