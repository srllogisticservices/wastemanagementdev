import PageHeader from '../components/PageHeader'
import { ECD_DIVISION } from '../branding'

export default function RequestResources() {
  return (
    <div>
      <PageHeader title="Request Resources / Data">
        Submit a request for official waste management data, reports, or documents from {ECD_DIVISION}
      </PageHeader>

      <div className="card">
        <h3>How to request</h3>
        <p>
          Members of the public, researchers, and partner organizations may request access to
          specific waste management datasets, provincial reports, or policy documents. Send your
          request to the Environment and Conservation Division with the details below.
        </p>
        <ul className="public-info-list">
          <li>Your name and organization</li>
          <li>Purpose of the data request</li>
          <li>Province(s) and data type required</li>
          <li>Preferred format (PDF, Excel, GIS, etc.)</li>
        </ul>
      </div>

      <div className="card request-form-card">
        <h3>Request form</h3>
        <form className="public-request-form" onSubmit={(e) => e.preventDefault()}>
          <label>
            Full name
            <input type="text" name="name" placeholder="Your name" />
          </label>
          <label>
            Organization
            <input type="text" name="organization" placeholder="Organization (optional)" />
          </label>
          <label>
            Email
            <input type="email" name="email" placeholder="your.email@example.com" />
          </label>
          <label>
            Request details
            <textarea name="details" rows={5} placeholder="Describe the data or resources you need..." />
          </label>
          <button type="submit" className="login-submit">Submit Request</button>
          <p className="portal-form-desc">
            Requests are reviewed by ECD staff. You will be contacted regarding availability and access.
          </p>
        </form>
      </div>
    </div>
  )
}
