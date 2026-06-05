import { Link } from 'react-router-dom'
import AppLayout from '../components/layout/app/App_layout'
import Button from '../components/layout/btn/Button'

function NotFound({ user, onLogout }) {
  return (
    <AppLayout user={user} onLogout={onLogout}>
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-xl p-10 text-center">

          <div className="text-7xl font-bold text-slate-100">
            404
          </div>

          <h1 className="mt-4 text-2xl font-semibold text-slate-100">
            Page Not Found
          </h1>

          <p className="mt-3 text-slate-400">
            The page you're looking for doesn't exist, may have been removed,
            or you don't have permission to access it.
          </p>

          <div className="mt-8 flex justify-center">
            <Link to="/home">
              <Button variant="outline">
                Return Home
              </Button>
            </Link>
          </div>

        </div>
      </div>
    </AppLayout>
  )
}

export default NotFound