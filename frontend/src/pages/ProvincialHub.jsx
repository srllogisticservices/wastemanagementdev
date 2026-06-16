import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ProvincialScopeBanner from '../components/ProvincialScopeBanner'
import ProvincialStaffAccessCard from '../components/ProvincialStaffAccessCard'

const HUB_MODULES = [
  {
    path: '/provincial-portal',
    label: 'Provincial Portal',
    desc: 'Ordinances, strategies, action plans, programs, categories, activities, and facilities',
  },
  {
    path: '/categories',
    label: 'Waste Categories',
    desc: 'National classification framework used when recording provincial waste data',
  },
  {
    path: '/activities',
    label: 'Waste Activities',
    desc: 'Collection, disposal, recycling, composting, monitoring, and enforcement forms',
  },
  {
    path: '/facilities',
    label: 'Waste Facilities',
    desc: 'Landfills, dumpsites, transfer stations, recycling centers, and collection points',
  },
]

export default function ProvincialHub() {
  const { provinceName, isProvincialPortalOnly } = useAuth()

  if (!isProvincialPortalOnly) {
    return (
      <div className="access-denied card">
        <h3>Provincial Hub</h3>
        <p>This hub is for provincial staff assigned to a province. National administrators use Waste Management.</p>
        <Link to="/waste-management">Go to Waste Management</Link>
      </div>
    )
  }

  return (
    <div>
      <ProvincialScopeBanner />

      <div className="page-header">
        <h2>{provinceName} Provincial Hub</h2>
        <p>
          Central access point for {provinceName} waste management forms.
          Each province and city council portal uses the same structure with isolated data entry.
        </p>
      </div>

      <div className="waste-mgmt-grid">
        {HUB_MODULES.map((mod) => (
          <Link key={mod.path} to={mod.path} className="card waste-mgmt-card">
            <h3>{mod.label}</h3>
            <p>{mod.desc}</p>
            <span className="province-portal-cta">Open {provinceName} forms →</span>
          </Link>
        ))}
      </div>

      <ProvincialStaffAccessCard provinceName={provinceName} />
    </div>
  )
}
