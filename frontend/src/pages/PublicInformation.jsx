import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import {
  ECD_ENQUIRIES_CONTACT,
  KEY_ECD_CONTACTS,
  PUBLIC_OFFICE_DETAILS,
} from '../contactInfo'
import { SOLOMON_PROVINCES } from '../portalStructure'
import { useApi, PageLoader } from '../components/common'
import PageHeader from '../components/PageHeader'

function ContactLink({ value, href }) {
  if (!value) return '—'
  if (href) {
    return <a href={href} className="contact-phone-link">{value}</a>
  }
  return value
}

function phoneCell(phone) {
  if (!phone) {
    return (
      <a href={ECD_ENQUIRIES_CONTACT.phoneHref} className="contact-phone-link">
        {ECD_ENQUIRIES_CONTACT.phone}
      </a>
    )
  }
  const digits = phone.replace(/\D/g, '')
  const href = digits ? `tel:+677${digits.replace(/^677/, '')}` : undefined
  return <ContactLink value={phone} href={href} />
}

function emailCell(email) {
  if (!email) return '—'
  return <a href={`mailto:${email}`} className="contact-phone-link">{email}</a>
}

export default function PublicInformation() {
  const fetchContacts = useCallback(() => api.getPublicContacts(), [])
  const { data, loading, error } = useApi(fetchContacts)
  const staff = data?.staff || []

  return (
    <div className="public-information-page">
      <PageHeader title="Public Information">
        Contact details and staff directory for public users and stakeholders.
        No staff login is required to view this information.
      </PageHeader>

      <div className="card public-info-section">
        <h3>Important Organization Information</h3>
        <p className="portal-form-desc">
          Official ECD waste management portal — use the contacts below for enquiries,
          data requests, and provincial coordination.
        </p>
        <div className="public-info-table-wrap">
          <table className="data-table public-info-table">
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Details</th>
              </tr>
            </thead>
            <tbody>
              {PUBLIC_OFFICE_DETAILS.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  <td>
                    <ContactLink value={row.value} href={row.href} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card public-info-section">
        <h3>Key ECD Contacts</h3>
        <p className="portal-form-desc">
          Primary points of contact for database enquiries and national coordination.
        </p>
        <div className="public-info-table-wrap">
          <table className="data-table public-info-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Title / Role</th>
                <th scope="col">Area of Responsibility</th>
                <th scope="col">Organization</th>
                <th scope="col">Phone</th>
                <th scope="col">Email</th>
              </tr>
            </thead>
            <tbody>
              {KEY_ECD_CONTACTS.map((contact) => (
                <tr key={`${contact.name}-${contact.title}`}>
                  <td>{contact.name}</td>
                  <td>{contact.title}</td>
                  <td>{contact.area}</td>
                  <td>{contact.organization}</td>
                  <td>{phoneCell(contact.phone)}</td>
                  <td>{emailCell(contact.email)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card public-info-section">
        <h3>ECD Staff Directory</h3>
        <p className="portal-form-desc">
          National and provincial waste management staff. Provincial officers support
          data entry and coordination for their respective province or city council.
        </p>
        <PageLoader loading={loading} error={error}>
          <div className="public-info-table-wrap">
            {staff.length === 0 ? (
              <p className="loading">No staff contacts available.</p>
            ) : (
              <table className="data-table public-info-table">
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Job Title</th>
                    <th scope="col">Coverage Area</th>
                    <th scope="col">Organization</th>
                    <th scope="col">Phone</th>
                    <th scope="col">Email</th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map((member, index) => (
                    <tr key={`${member.job_title}-${member.coverage_area}-${index}`}>
                      <td>{member.name}</td>
                      <td>{member.job_title}</td>
                      <td>{member.coverage_area}</td>
                      <td>{member.organization || member.department}</td>
                      <td>{phoneCell(member.phone)}</td>
                      <td>{emailCell(member.email)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </PageLoader>
      </div>

      <div className="card public-info-section">
        <h3>Provinces Covered</h3>
        <div className="activity-chips">
          {SOLOMON_PROVINCES.map((p) => (
            <span className="chip" key={p}>{p}</span>
          ))}
        </div>
        <p className="portal-form-desc">
          Detailed provincial database records require authorized staff login.
          {' '}<Link to="/request-resources">Request resources or data</Link>
          {' '}or <Link to="/contact">contact ECD</Link> for official reports.
        </p>
      </div>
    </div>
  )
}
