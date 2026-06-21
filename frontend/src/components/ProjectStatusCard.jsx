import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { StatusBadge } from './common'

const STATUS_OPTIONS = [
  { value: 'planned', label: 'Planned' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'suspended', label: 'Suspended' },
]

function formatCommentDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function ProjectStatusCard({
  project,
  defaultExpanded = false,
  canChangeStatus = false,
  onStatusChange,
  readOnly = false,
  highlightProvince = null,
}) {
  const { isStaff, hasPermission } = useAuth()
  const [expanded, setExpanded] = useState(defaultExpanded)
  const [comments, setComments] = useState([])
  const [loadingComments, setLoadingComments] = useState(false)
  const [commentError, setCommentError] = useState(null)
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [statusSaving, setStatusSaving] = useState(false)
  const [statusError, setStatusError] = useState(null)

  const canComment = isStaff && (
    hasPermission('provincial_portal.view')
    || hasPermission('projects.manage')
    || hasPermission('projects.view')
    || hasPermission('administration.manage')
  )

  const loadComments = useCallback(async () => {
    setLoadingComments(true)
    setCommentError(null)
    try {
      const data = await api.getProjectComments(project.id)
      setComments(data || [])
    } catch (err) {
      setCommentError(err.message)
    } finally {
      setLoadingComments(false)
    }
  }, [project.id])

  useEffect(() => {
    if (expanded && isStaff) {
      loadComments()
    }
  }, [expanded, isStaff, loadComments])

  const handleSubmitComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim() || !canComment) return
    setSubmitting(true)
    setCommentError(null)
    setSubmitSuccess(false)
    try {
      const created = await api.addProjectComment(project.id, newComment.trim())
      setComments((prev) => [created, ...prev])
      setNewComment('')
      setSubmitSuccess(true)
    } catch (err) {
      setCommentError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const commentCount = project.comment_count ?? comments.length

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value
    if (!canChangeStatus || !onStatusChange || newStatus === project.status) return
    setStatusSaving(true)
    setStatusError(null)
    try {
      await onStatusChange(project.id, newStatus)
      project.status = newStatus
    } catch (err) {
      setStatusError(err.message)
    } finally {
      setStatusSaving(false)
    }
  }

  const isOwnProvince = !highlightProvince
    || project.province_name === highlightProvince
    || !project.province_name
  const effectiveReadOnly = readOnly && !isOwnProvince
  const canPostComment = canComment && !effectiveReadOnly
  const showStatusControl = canChangeStatus && onStatusChange && !readOnly

  return (
    <article className={`project-status-card${isOwnProvince && highlightProvince ? ' project-card-own-province' : ''}`}>
      <div className="project-status-card-header">
        <div>
          <h4>{project.name}</h4>
          {project.province_name && (
            <span className="project-province-tag">{project.province_name}</span>
          )}
          {effectiveReadOnly && (
            <span className="portal-section-readonly-badge">Read-only</span>
          )}
        </div>
        {showStatusControl ? (
          <div className="project-status-cell">
            <select
              value={project.status}
              onChange={handleStatusChange}
              disabled={statusSaving}
              className="project-status-select"
              aria-label={`Change status for ${project.name}`}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            {statusError && <span className="project-status-error">{statusError}</span>}
          </div>
        ) : (
          <StatusBadge status={project.status} />
        )}
      </div>

      <dl className="project-status-reference">
        <div className="project-status-ref-item">
          <dt>Project Type</dt>
          <dd>{project.project_type_display || project.project_type}</dd>
        </div>
        <div className="project-status-ref-item">
          <dt>Implementing Agency</dt>
          <dd>{project.implementing_agency || '—'}</dd>
        </div>
        <div className="project-status-ref-item">
          <dt>Donor</dt>
          <dd>{project.donor_agency || '—'}</dd>
        </div>
        <div className="project-status-ref-item">
          <dt>Duration</dt>
          <dd>{project.duration_display || `${project.start_date} — ${project.end_date || 'Ongoing'}`}</dd>
        </div>
        <div className="project-status-ref-item">
          <dt>Status</dt>
          <dd><StatusBadge status={project.status} /></dd>
        </div>
      </dl>

      {project.description && (
        <p className="project-status-desc">{project.description}</p>
      )}

      {project.external_url && (
        <p className="project-status-link">
          <a href={project.external_url} target="_blank" rel="noopener noreferrer">
            External project link →
          </a>
        </p>
      )}

      <button
        type="button"
        className="project-status-toggle"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
      >
        {expanded ? 'Hide status comments' : `View${canPostComment ? ' & comment on' : ''} status (${commentCount})`}
      </button>

      {expanded && (
        <div className="project-status-comments">
          <h5>Status comments</h5>
          <p className="portal-form-desc">
            Reference the current project status, implementation progress, donor coordination,
            or duration updates. Comments are recorded against the status at the time of posting.
          </p>

          {loadingComments && <p className="loading">Loading comments…</p>}
          {commentError && <div className="login-error">{commentError}</div>}

          {!loadingComments && comments.length === 0 && (
            <p className="portal-empty-hint">No status comments yet.</p>
          )}

          <ul className="project-comment-list">
            {comments.map((c) => (
              <li key={c.id} className="project-comment-item">
                <div className="project-comment-meta">
                  <strong>{c.author_name}</strong>
                  <span>{formatCommentDate(c.created_at)}</span>
                  <StatusBadge status={c.status_at_comment} />
                </div>
                <p>{c.body}</p>
              </li>
            ))}
          </ul>

          {canPostComment ? (
            <form className="project-comment-form" onSubmit={handleSubmitComment}>
              {submitSuccess && (
                <div className="activity-form-success">Comment posted.</div>
              )}
              <label>
                Add status comment
                <textarea
                  rows={3}
                  value={newComment}
                  onChange={(e) => {
                    setNewComment(e.target.value)
                    setSubmitSuccess(false)
                  }}
                  placeholder="Note progress, delays, donor updates, or duration changes for this project status…"
                  required
                />
              </label>
              <button type="submit" className="header-login-btn" disabled={submitting}>
                {submitting ? 'Posting…' : 'Post comment'}
              </button>
            </form>
          ) : (
            <p className="portal-form-desc">Staff login is required to post status comments.</p>
          )}
        </div>
      )}
    </article>
  )
}
