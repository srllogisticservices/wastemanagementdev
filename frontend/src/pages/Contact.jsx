import EnquiriesContactCard from '../components/EnquiriesContactCard'
import ProvincialStaffAccessCard from '../components/ProvincialStaffAccessCard'
import { ECD_ENQUIRIES_CONTACT } from '../contactInfo'

export default function Contact() {
  return (
    <div>
      <div className="page-header">
        <h2>Contact ECD</h2>
        <p>Environment Conservation Division — Solomon Islands</p>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Environment Conservation Division</h3>
          <p><strong>Ministry:</strong> {ECD_ENQUIRIES_CONTACT.ministry}</p>
          <p><strong>Country:</strong> Solomon Islands</p>
          <p><strong>Portal:</strong> Waste Management Database Portal</p>
        </div>

        <EnquiriesContactCard />
      </div>

      <ProvincialStaffAccessCard />

      <div className="card contact-form-card">
        <h3>Send a message</h3>
        <p className="portal-form-desc">
          For general enquiries, contact {ECD_ENQUIRIES_CONTACT.name},{' '}
          {ECD_ENQUIRIES_CONTACT.role}, on{' '}
          <a href={ECD_ENQUIRIES_CONTACT.phoneHref}>{ECD_ENQUIRIES_CONTACT.phone}</a>.
        </p>
        <form className="public-request-form" onSubmit={(e) => e.preventDefault()}>
          <label>
            Name
            <input type="text" name="name" placeholder="Your name" />
          </label>
          <label>
            Email
            <input type="email" name="email" placeholder="your.email@example.com" />
          </label>
          <label>
            Subject
            <input type="text" name="subject" placeholder="Subject of your enquiry" />
          </label>
          <label>
            Message
            <textarea name="message" rows={5} placeholder="Your message to ECD..." />
          </label>
          <button type="submit" className="login-submit">Send Message</button>
        </form>
      </div>
    </div>
  )
}
