import { ECD_ENQUIRIES_CONTACT } from '../contactInfo'

export default function EnquiriesContactCard({ title = 'Enquiries' }) {
  const contact = ECD_ENQUIRIES_CONTACT

  return (
    <div className="card contact-enquiries-card">
      <h3>{title}</h3>
      <div className="contact-enquiry-profile">
        <p className="contact-enquiry-name">{contact.name}</p>
        <p className="contact-enquiry-role">
          {contact.role} | Phone{' '}
          <a href={contact.phoneHref} className="contact-phone-link">{contact.phone}</a>
        </p>
        <p className="contact-enquiry-org">
          {contact.organization}
          <br />
          {contact.ministry}
        </p>
      </div>
    </div>
  )
}
