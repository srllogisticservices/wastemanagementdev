import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { useApi } from './common'

import { ECD_LOGO_SRC } from '../branding'

export default function Header() {
  const { user, isStaff, openLogin } = useAuth()
  const fetchSettings = useCallback(() => api.getSettings(), [])
  const { data: settings } = useApi(fetchSettings)

  const country = settings?.find?.((s) => s.key === 'country')?.value || 'Solomon Islands'

  const displayUser = user || {
    name: 'Public User',
    role: 'Public Portal Access',
    description: 'Read-only access to national waste management data and reports',
  }

  return (
    <header className="app-header">
      <div className="header-left">
        <Link to="/" className="header-logo" aria-label="ECD — Environment Conservation Division home">
          <img
            src={ECD_LOGO_SRC}
            alt="Environment Conservation Division logo"
            className="header-logo-image"
            width={52}
            height={52}
          />
          <div className="header-logo-text">
            <span className="header-logo-title">Environment Conservation Division</span>
            <span className="header-logo-subtitle">{country}</span>
          </div>
        </Link>
      </div>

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
