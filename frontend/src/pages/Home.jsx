import { useNavigate } from 'react-router-dom'
import { getUserById, getValueFromLink } from '../services/api.service'
import AppLayout from '../components/layout/app/App_layout';
import '../index.css'

function Home({ user, onLogout, isAuthenticated, isAuthReady }) {
	return (
		<AppLayout user={user} onLogout={onLogout}>

			<h1 className="text-2xl font-semibold text-white">
				Welcome back{user?.first_name ? `, ${user.first_name}` : ''}
			</h1>
			<p className="text-gray-500 text-sm mt-1">
				{user?.email}
			</p>

			<div className="block md:hidden text-red-500">MOBILE</div>
<div className="hidden md:block text-green-500">DESKTOP</div>

		</AppLayout>
	)
}

export default Home