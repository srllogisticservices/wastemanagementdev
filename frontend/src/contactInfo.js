import { ECD_DIVISION, ECD_MINISTRY, PORTAL_NAME } from './branding'

export const ECD_ENQUIRIES_CONTACT = {
  name: 'Mr. Wendy Beti',
  role: 'Database Coordinator',
  phone: '788888',
  phoneHref: 'tel:+677788888',
  email: 'enquiries@ecd.gov.sb',
  organization: 'Environment and Conservation Division (ECD)',
  ministry: ECD_MINISTRY,
}

/** Organization details shown on the public information page */
export const PUBLIC_OFFICE_DETAILS = [
  { label: 'Ministry', value: ECD_MINISTRY },
  { label: 'Division', value: ECD_DIVISION },
  { label: 'Country', value: 'Solomon Islands' },
  { label: 'Portal', value: PORTAL_NAME },
  {
    label: 'Primary Enquiries Phone',
    value: ECD_ENQUIRIES_CONTACT.phone,
    href: ECD_ENQUIRIES_CONTACT.phoneHref,
  },
  {
    label: 'Database Coordinator Email',
    value: ECD_ENQUIRIES_CONTACT.email,
    href: `mailto:${ECD_ENQUIRIES_CONTACT.email}`,
  },
  { label: 'Office Hours', value: 'Monday–Friday, 8:00 AM – 4:30 PM' },
  {
    label: 'Data & Resource Requests',
    value: 'Submit via Request Resources or contact the Database Coordinator',
  },
]

/** Key national contacts for public stakeholders */
export const KEY_ECD_CONTACTS = [
  {
    name: ECD_ENQUIRIES_CONTACT.name,
    title: ECD_ENQUIRIES_CONTACT.role,
    area: 'National — database enquiries, data coordination & portal support',
    phone: ECD_ENQUIRIES_CONTACT.phone,
    phoneHref: ECD_ENQUIRIES_CONTACT.phoneHref,
    email: ECD_ENQUIRIES_CONTACT.email,
    organization: ECD_ENQUIRIES_CONTACT.organization,
  },
  {
    name: 'ECD National Administrator',
    title: 'National Waste Database Administrator',
    area: 'National — system administration & provincial coordination',
    phone: ECD_ENQUIRIES_CONTACT.phone,
    phoneHref: ECD_ENQUIRIES_CONTACT.phoneHref,
    email: 'admin@ecd.gov.sb',
    organization: ECD_ENQUIRIES_CONTACT.organization,
  },
]
