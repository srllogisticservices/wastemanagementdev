import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { ECD_DIVISION, ECD_HEADER_BG_SRC, ECD_HEADER_LOGO_SRC, ECD_MINISTRY, PORTAL_NAME } from '../branding'

export default function Header() {
  const { user, isStaff, openLogin } = useAuth()
  const navigate = useNavigate()
  const [headerQuery, setHeaderQuery] = useState('')

  const displayUser = user || {
    name: 'Public User',
    role: 'Public Portal Access',
    description: 'Read-only access to national waste management data and reports',
  }

  const handleHeaderSearch = (e) => {
    e.preventDefault()
    const q = headerQuery.trim()
    if (q.length >= 2) {
      navigate(`/search?q=${encodeURIComponent(q)}`)
    } else {
      navigate('/search')
    }
  }

  return (
    <header
      className="app-header"
      style={{
        backgroundImage: `linear-gradient(rgba(26, 61, 50, 0.38), rgba(26, 61, 50, 0.38)), url(${ECD_HEADER_BG_SRC})`,
      }}
    >
      <div className="header-left">
        <div className="header-brand">
          <Link to="/" className="header-logo-link" aria-label="Home">
            <div className="header-logo-slot">
              <img
                src={ECD_HEADER_LOGO_SRC}
                alt="ECD logo"
                className="header-logo-image"
              />
            </div>
          </Link>
          <p className="header-brand-text">
            <span className="header-brand-ministry">{ECD_MINISTRY}</span>
            <span className="header-brand-division">{ECD_DIVISION}</span>
            <span className="header-brand-portal">{PORTAL_NAME}</span>
          </p>
        </div>
      </div>

      <form className="header-search" onSubmit={handleHeaderSearch} role="search">
        <input
          type="search"
          value={headerQuery}
          onChange={(e) => setHeaderQuery(e.target.value)}
          placeholder="Search database…"
          aria-label="Search database"
        />
        <button type="submit" aria-label="Search">Search</button>
      </form>

      <div className="header-right">
        <div className="header-meta">
          <span className={`header-badge${isStaff ? ' header-badge-staff' : ''}`}>
            {isStaff ? 'Staff Access' : 'Public Portal'}
          </span>
        </div>

        <div className="header-user">
          <div className="header-user-avatar" aria-hidden="true">
            {displayUser.name?.charAt(0) || 'P'}
          </div>
          <div className="header-user-details">
            <span className="header-user-name">{displayUser.name}</span>
            <span className="header-user-role">{displayUser.role}</span>
            {!isStaff && (
              <span className="header-user-desc">{displayUser.description}</span>
            )}
          </div>
          {!isStaff && (
            <button type="button" className="header-login-btn" onClick={openLogin}>
              Staff Login
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
