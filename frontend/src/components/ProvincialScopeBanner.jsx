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
        You are viewing and entering data for <strong>{provinceName}</strong> only.
        All records are stored in the national database and are not visible to other provinces.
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
