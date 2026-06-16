import { useAuth } from '../context/AuthContext'

function hasImportExportAccess(hasPermission) {
  return (
    hasPermission('data_import_export.view')
    || hasPermission('data_import_export.submit')
    || hasPermission('administration.view')
    || hasPermission('administration.manage')
  )
}

export default function ProtectedRoute({ children, permission, permissions, staffOnly = false }) {
  const { user, loading, isStaff, hasPermission } = useAuth()

  if (loading) {
    return <div className="loading">Checking access...</div>
  }

  if (staffOnly && !isStaff) {
    return (
      <div className="access-denied card">
        <h3>Staff Only Access</h3>
        <p>This section requires staff login. Public users have read-only access to general portal data.</p>
        <p>Please use the <strong>Staff Login</strong> button in the header to sign in.</p>
      </div>
    )
  }

  const codes = permissions || (permission ? [permission] : [])
  if (codes.length > 0 && !codes.some((code) => hasPermission(code))) {
    return (
      <div className="access-denied card">
        <h3>Permission Restricted</h3>
        <p>Your role does not include access to this module.</p>
        <p>Contact your provincial or national administrator to request permissions.</p>
      </div>
    )
  }

  return children
}

export { hasImportExportAccess }
