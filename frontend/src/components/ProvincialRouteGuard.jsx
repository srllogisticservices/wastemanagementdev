import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/** Paths provincial staff may access (own province data only). */
export const PROVINCIAL_STAFF_PATHS = [
  '/provincial-portal',
  '/provincial-hub',
  '/categories',
  '/activities',
  '/facilities',
  '/compliance',
  '/resources',
  '/data-import-export',
]

/** Paths blocked for provincial staff — national modules only. */
const NATIONAL_ONLY_PATHS = [
  '/dashboard',
  '/provinces',
  '/waste-management',
  '/gis',
  '/projects',
  '/monitoring',
  '/reports',
  '/complaints',
  '/administration',
]

export default function ProvincialRouteGuard({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="loading">Checking access...</div>
  }

  if (user?.portal_scope === 'provincial' && NATIONAL_ONLY_PATHS.includes(location.pathname)) {
    return <Navigate to="/provincial-hub" replace />
  }

  return children
}

export function ProvincialPortalRoute({ children }) {
  const { user, loading, hasPermission } = useAuth()

  if (loading) {
    return <div className="loading">Checking access...</div>
  }

  if (!user?.is_staff) {
    return (
      <div className="access-denied card">
        <h3>Staff Only Access</h3>
        <p>The provincial portal requires staff login.</p>
      </div>
    )
  }

  const canAccess = hasPermission('provincial_portal.view')
    || (user?.portal_scope === 'national' && (
      hasPermission('provinces.view')
      || hasPermission('administration.view')
      || hasPermission('administration.manage')
    ))

  if (!canAccess) {
    return (
      <div className="access-denied card">
        <h3>Provincial Portal Restricted</h3>
        <p>Your role does not include provincial portal access.</p>
      </div>
    )
  }

  return children
}
