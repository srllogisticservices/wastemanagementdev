import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
          <p>Authorized ECD and provincial staff only. Public users can browse without logging in.</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="login-error">{error}</div>}

          <label>
            Username
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. ecd.admin or staff.mal"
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
            {submitting ? 'Signing in...' : 'Sign In to Database'}
          </button>
        </form>

        <div className="login-help">
          <p><strong>Demo accounts:</strong></p>
          <ul>
            <li>National Admin: <code>ecd.admin</code> / <code>admin123</code></li>
            <li>Provincial Officer: <code>staff.mal</code> / <code>staff123</code></li>
          </ul>
        </div>
      </div>
    </div>
  )
}
