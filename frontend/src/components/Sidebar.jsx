import { useMemo } from 'react'
import { NavLink } from 'react-router-dom'
import { getNavItemsForUser } from '../portalStructure'
import { useAuth } from '../context/AuthContext'
import { NAV_ICONS } from './SidebarIcons'
import { ECD_LOGO_SRC } from '../branding'

function NavIcon({ name, active }) {
  const Icon = NAV_ICONS[name]
  if (!Icon) return null
  return (
    <span className={`nav-icon${active ? ' nav-icon-active' : ''}`}>
      <Icon />
    </span>
  )
}

export default function Sidebar() {
  const { user, isStaff, openLogin, logout } = useAuth()
  const navItems = useMemo(() => getNavItemsForUser(user), [user])

  const handleAction = (action) => {
    if (action === 'staff-login') openLogin()
    if (action === 'logout') logout()
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <img
          src={ECD_LOGO_SRC}
          alt=""
          className="sidebar-brand-logo"
          width={44}
          height={44}
        />
        <h1>WMD Portal</h1>
        <p>Waste Management Database</p>
        <span className="sidebar-country">Solomon Islands</span>
        <span className={`sidebar-access-badge${isStaff ? ' sidebar-access-staff' : ''}`}>
          {isStaff ? 'Staff Portal' : 'Public Portal'}
        </span>
      </div>

      <nav className="sidebar-nav" aria-label={isStaff ? 'Staff navigation' : 'Public navigation'}>
        {navItems.map((item) => {
          if (item.action) {
            return (
              <div key={item.action} className="nav-section">
                <button
                  type="button"
                  className={`nav-link nav-link-action${item.action === 'logout' ? ' nav-link-logout' : ' nav-link-login'}`}
                  onClick={() => handleAction(item.action)}
                >
                  <NavIcon name={item.icon} active={false} />
                  <span className="nav-label">{item.label}</span>
                </button>
              </div>
            )
          }

          return (
            <div key={item.path} className="nav-section">
              <NavLink
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `nav-link nav-link-dashboard${isActive ? ' active' : ' inactive'}`
                }
              >
                {({ isActive }) => (
                  <>
                    <NavIcon name={item.icon} active={isActive} />
                    <span className="nav-label">{item.label}</span>
                  </>
                )}
              </NavLink>
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
