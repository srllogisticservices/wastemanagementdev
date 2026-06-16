import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ECD_ENQUIRIES_CONTACT } from '../contactInfo'

export default function ProvincialStaffAccessCard({ provinceName }) {
  const { openLogin, isStaff, user } = useAuth()
  const displayProvince = provinceName || user?.province_name || 'your province'

  return (
    <div className="card provincial-staff-access-card">
      <h3>Provincial Profile — Staff Access</h3>
      <p className="portal-form-desc">
        Authorized provincial waste officers access the <strong>{displayProvince}</strong> portal
        after staff login. Your provincial profile is linked to your assigned province — data entry,
        programs, activities, and facilities are scoped to {displayProvince} only.
      </p>
      <ul className="public-info-list">
        <li>Use <strong>Staff Login</strong> with your provincial account (e.g. <code>staff.mal</code>, <code>staff.hcc</code>)</li>
        <li>Open <Link to="/provincial-portal">Provincial Portal</Link> or <Link to="/provincial-hub">Provincial Hub</Link> after signing in</li>
        <li>Contact the Database Coordinator for new accounts, password resets, or permission changes</li>
      </ul>
      <div className="provincial-staff-access-contact">
        <p><strong>{ECD_ENQUIRIES_CONTACT.name}</strong> — {ECD_ENQUIRIES_CONTACT.role}</p>
        <p>
          Phone{' '}
          <a href={ECD_ENQUIRIES_CONTACT.phoneHref} className="contact-phone-link">
            {ECD_ENQUIRIES_CONTACT.phone}
          </a>
        </p>
        <p className="contact-enquiry-org">
          {ECD_ENQUIRIES_CONTACT.organization} / {ECD_ENQUIRIES_CONTACT.ministry}
        </p>
      </div>
      {!isStaff && (
        <button type="button" className="header-login-btn" onClick={openLogin}>
          Staff Login
        </button>
      )}
    </div>
  )
}
