import { Link } from 'react-router-dom'
import { SOLOMON_PROVINCES } from '../portalStructure'

export default function PublicInformation() {
  return (
    <div>
      <div className="page-header">
        <h2>Public Information</h2>
        <p>Read-only information available to the public without staff login</p>
      </div>

      <div className="card">
        <h3>What you can access publicly</h3>
        <ul className="public-info-list">
          <li>Overview of ECD waste management mandate and provincial coverage</li>
          <li>General information about waste categories and national framework</li>
          <li>Guidance on how to request official data or resources from ECD</li>
          <li>Contact details for Environment Conservation Division</li>
        </ul>
      </div>

      <div className="card">
        <h3>Provinces covered</h3>
        <div className="activity-chips">
          {SOLOMON_PROVINCES.map((p) => (
            <span className="chip" key={p}>{p}</span>
          ))}
        </div>
        <p className="portal-form-desc">
          Detailed provincial database records require authorized staff login.
          {' '}<Link to="/request-resources">Request resources or data</Link> for official reports.
        </p>
      </div>
    </div>
  )
}
