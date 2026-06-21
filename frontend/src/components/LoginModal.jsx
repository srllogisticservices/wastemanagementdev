import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PORTAL_NAME } from '../branding'
import { useAuth } from '../context/AuthContext'

export default function LoginModal({ open, onClose }) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!open) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const loggedInUser = await login(username.trim(), password)
      setUsername('')
      setPassword('')
      onClose()
      if (loggedInUser?.portal_scope === 'provincial') {
        navigate('/provincial-portal')
      } else {
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login-overlay" onClick={onClose} role="presentation">
      <div className="login-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-labelledby="login-title">
        <button type="button" className="login-close" onClick={onClose} aria-label="Close">×</button>

        <div className="login-header">
          <span className="login-staff-badge">Staff Only Access</span>
          <h3 id="login-title">Staff Login</h3>
          <p>{PORTAL_NAME} — authorized ECD and provincial staff only.</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="login-error">{error}</div>}

          <label>
            Username
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Staff username"
              autoComplete="username"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          <button type="submit" className="login-submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Staff Login'}
          </button>
        </form>
      </div>
    </div>
  )
}
