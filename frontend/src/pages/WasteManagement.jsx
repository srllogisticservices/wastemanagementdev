import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function WasteManagement() {
  const { isStaff, isProvincialPortalOnly } = useAuth()

  if (isProvincialPortalOnly) {
    return <Navigate to="/provincial-portal" replace />
  }

  const modules = [
    {
      path: '/provincial-portal',
      label: 'Provincial Portals',
      desc: 'Ordinances, strategies, action plans, programs, categories, activities, and facilities per province',
      staffOnly: true,
    },
    {
      path: '/categories',
      label: 'Waste Categories',
      desc: 'Solid, liquid, healthcare, e-waste, and hazardous waste classifications',
    },
    {
      path: '/activities',
      label: 'Waste Activities',
      desc: 'Collection, disposal, recycling, composting, monitoring, and enforcement records',
    },
    {
      path: '/facilities',
      label: 'Waste Facilities',
      desc: 'Landfills, dumpsites, transfer stations, recycling centers, and collection points',
    },
  ].filter((mod) => !mod.staffOnly || isStaff)

  return (
    <div>
      <div className="page-header portal-brand-header">
        <h2>Waste Management</h2>
        <p>Categories, activities, facilities, and provincial program data</p>
      </div>

      <div className="waste-mgmt-grid">
        {modules.map((mod) => (
          <Link key={mod.path} to={mod.path} className="card waste-mgmt-card">
            <h3>{mod.label}</h3>
            <p>{mod.desc}</p>
            <span className="province-portal-cta">Open →</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
