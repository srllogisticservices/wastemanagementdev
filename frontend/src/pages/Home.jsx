import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { ECD_DIVISION, PORTAL_FULL_NAME } from '../branding'
import { PUBLIC_NAV_ITEMS } from '../portalStructure'

const PUBLIC_QUICK_LINKS = PUBLIC_NAV_ITEMS.filter(
  (item) => item.path && item.path !== '/',
)

export default function Home() {
  return (
    <div className="home-page">
      <PageHeader title="Home">
        Welcome to the {PORTAL_FULL_NAME} — {ECD_DIVISION}
      </PageHeader>

      <div className="public-hero card">
        <h3>National Waste Management Information</h3>
        <p>
          This portal provides public access to waste management information across all nine
          provinces of Solomon Islands. Browse about ECD, search the database, submit complaints,
          and view public information without logging in. Authorized staff can sign in for
          database management.
        </p>
        <div className="public-hero-links">
          {PUBLIC_QUICK_LINKS.map((item) => (
            <Link key={item.path} to={item.path} className="public-link-card">
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
