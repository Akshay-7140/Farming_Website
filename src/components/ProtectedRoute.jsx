import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Spinner } from './ui'

/** Redirects to /login when signed out. Pass `permission` to also require a role capability. */
export default function ProtectedRoute({ permission }) {
  const { user, booting, can } = useAuth()
  const location = useLocation()
  if (booting) return <div className="grid h-screen place-items-center"><Spinner className="h-8 w-8" /></div>
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (permission && !can(permission))
    return (
      <div className="grid place-items-center px-6 py-24 text-center">
        <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-red-50 text-red-600"><ShieldAlert className="h-6 w-6" /></span>
        <p className="text-lg font-bold text-ink">You don't have access to this page</p>
        <p className="mt-1 max-w-sm text-sm text-ink-soft">Your role ({user.role}) can't open it. Ask an Admin if you need access.</p>
      </div>
    )
  return <Outlet />
}
