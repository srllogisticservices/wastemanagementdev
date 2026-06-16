import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div>
      <div className="page-header">
        <h2>Home</h2>
        <p>
          Welcome to the Solomon Islands Waste Management Database Portal —
          Environment Conservation Division (ECD)
        </p>
      </div>

      <div className="public-hero card">
        <h3>National Waste Management Information</h3>
        <p>
          This portal provides public access to waste management information across all nine
          provinces of Solomon Islands. Browse about ECD, public information, and contact details
          without logging in. Authorized staff can sign in for database management.
        </p>
        <div className="public-hero-links">
          <Link to="/about" className="public-link-card">About ECD Waste Management</Link>
          <Link to="/public-information" className="public-link-card">Public Information</Link>
          <Link to="/request-resources" className="public-link-card">Request Resources / Data</Link>
          <Link to="/contact" className="public-link-card">Contact ECD</Link>
        </div>
      </div>
    </div>
  )
}
