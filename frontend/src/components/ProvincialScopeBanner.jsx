import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/** Banner shown on provincial staff pages — data is central, view is province-scoped. */
export default function ProvincialScopeBanner() {
  const { isProvincialPortalOnly, provinceName } = useAuth()
  if (!isProvincialPortalOnly) return null

  return (
    <div className="provincial-scope-banner card">
      <span className="provincial-portal-badge">{provinceName} Province Portal</span>
      <p>
        You enter and manage <strong>waste activities</strong> and <strong>facilities</strong> for{' '}
        <strong>{provinceName}</strong> only.
        {' '}In your provincial portal, <strong>programs and projects</strong> from all provinces
        are shown <strong>read-only</strong> for national reference.
      </p>
      <div className="provincial-scope-links">
        <Link to="/provincial-portal">Provincial Portal</Link>
        <Link to="/provincial-hub">Provincial Hub</Link>
        <Link to="/categories">Categories</Link>
        <Link to="/activities">Activities</Link>
        <Link to="/facilities">Facilities</Link>
      </div>
    </div>
  )
}
