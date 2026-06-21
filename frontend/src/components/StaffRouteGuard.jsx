import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const STAFF_ONLY_PATHS = [
  '/dashboard',
  '/provinces',
  '/waste-management',
  '/gis',
  '/projects',
  '/compliance',
  '/reports',
  '/resources',
  '/data-import-export',
  '/administration',
  '/provincial-portal',
  '/provincial-hub',
  '/categories',
  '/activities',
  '/facilities',
  '/monitoring',
]

export default function StaffRouteGuard({ children }) {
  const { isStaff, loading, openLogin } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="loading">Checking access...</div>
  }

  const needsStaff = STAFF_ONLY_PATHS.some(
    (p) => location.pathname === p || location.pathname.startsWith(`${p}/`),
  )

  if (needsStaff && !isStaff) {
    return (
      <div className="access-denied card">
        <h3>Staff Only Access</h3>
        <p>This section requires staff login.</p>
        <button type="button" className="login-submit" onClick={openLogin}>
          Staff Login
        </button>
      </div>
    )
  }

  return children
}

export function StaffHomeRedirect({ children }) {
  const { isStaff, loading, user } = useAuth()

  if (loading) return <div className="loading">Loading...</div>
  if (isStaff) {
    const target = user?.portal_scope === 'provincial' ? '/provincial-portal' : '/dashboard'
    return <Navigate to={target} replace />
  }
  return children
}
