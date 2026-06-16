import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import ProjectStatusCard from '../components/ProjectStatusCard'
import {
  useApi,
  useRefreshableApi,
  fetchEmptyList,
  PageLoader,
} from '../components/common'

const PROJECT_CONFIG = [
  {
    key: 'j_prism_3',
    title: 'J-JRISMS (J-PRISM 3)',
    projectType: 'j_prism_3',
    requiresProvince: false,
    description: 'National J-JRISMS framework program under J-PRISM 3',
  },
  {
    key: 'provincial',
    title: 'Provincial Projects',
    projectType: 'provincial',
    requiresProvince: true,
    description: 'Province-led waste management projects',
  },
  {
    key: 'donor',
    title: 'Donor Projects',
    projectType: 'donor',
    requiresProvince: true,
    description: 'Donor-funded initiatives by province',
  },
  {
    key: 'community',
    title: 'Community Projects',
    projectType: 'community',
    requiresProvince: true,
    description: 'Community-based waste management projects',
  },
  {
    key: 'awareness_campaign',
    title: 'Awareness Campaigns',
    projectType: 'awareness_campaign',
    requiresProvince: true,
    description: 'Public awareness and education campaigns',
  },
]

const EMPTY_FORM = {
  name: '',
  description: '',
  implementing_agency: '',
  donor_agency: '',
  contact_person: '',
  contact_phone: '',
  external_url: '',
  budget: '',
  start_date: '',
  end_date: '',
}

export default function Projects() {
  const { isStaff, hasPermission } = useAuth()
  const [activeKey, setActiveKey] = useState(PROJECT_CONFIG[0].key)

  const activeConfig = PROJECT_CONFIG.find((c) => c.key === activeKey) || PROJECT_CONFIG[0]
  const canManage = hasPermission('projects.manage') || hasPermission('administration.manage')
  const canChangeStatus = hasPermission('administration.manage')

  return (
    <div className="projects-page">
      <div className="page-header portal-brand-header">
        <h2>Projects & Programs</h2>
        <p>
          J-JRISMS — record and manage national and provincial projects. Provincial projects are
          linked to their respective provincial portals. Only administrators can change project status.
        </p>
      </div>

      <nav className="activity-type-tabs" aria-label="Project categories">
        {PROJECT_CONFIG.map((cfg) => (
          <button
            key={cfg.key}
            type="button"
            className={`activity-type-tab${activeKey === cfg.key ? ' active' : ''}`}
            onClick={() => setActiveKey(cfg.key)}
          >
            {cfg.title}
          </button>
        ))}
      </nav>

      <ProjectPanel
        config={activeConfig}
        isStaff={isStaff}
        canManage={canManage}
        canChangeStatus={canChangeStatus}
      />
    </div>
  )
}

function ProjectPanel({ config, isStaff, canManage, canChangeStatus }) {
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [province, setProvince] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  const needsProvinces = canManage && config.requiresProvince
  const fetchProvinces = useCallback(
    () => (needsProvinces ? api.getProvinces() : fetchEmptyList()),
    [needsProvinces],
  )
  const provinces = useApi(fetchProvinces, { enabled: needsProvinces })

  const fetchRecords = useCallback(
    () => api.getProjectsByType(config.projectType),
    [config.projectType],
  )
  const { data, loading, error, reload } = useRefreshableApi(fetchRecords)

  useEffect(() => {
    setForm({ ...EMPTY_FORM })
    setProvince('')
    setSubmitError(null)
    setSubmitSuccess(false)
  }, [config.key])

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setSubmitSuccess(false)
  }

  const handleStatusChange = useCallback(async (id, status) => {
    await api.updateProjectStatus(id, status)
    reload()
  }, [reload])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!canManage) return
    setSubmitting(true)
    setSubmitError(null)
    setSubmitSuccess(false)
    try {
      const payload = {
        name: form.name,
        project_type: config.projectType,
        description: form.description,
        implementing_agency: form.implementing_agency,
        donor_agency: form.donor_agency,
        contact_person: form.contact_person,
        contact_phone: form.contact_phone,
        external_url: form.external_url,
        start_date: form.start_date,
        end_date: form.end_date || null,
      }
      if (form.budget) payload.budget = form.budget
      if (config.requiresProvince && province) {
        payload.province = Number(province)
      }
      await api.createProject(payload)
      setForm({ ...EMPTY_FORM })
      setProvince('')
      setSubmitSuccess(true)
      reload()
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="card activity-panel">
      <h3>{config.title}</h3>
      <p className="portal-form-desc">{config.description}</p>

      {canManage ? (
        <form className="activity-form" onSubmit={handleSubmit}>
          <p className="portal-form-desc">
            Enter full project details below. New projects are saved as <strong>Planned</strong> until
            an administrator updates the status.
          </p>

          {submitError && <div className="login-error">{submitError}</div>}
          {submitSuccess && (
            <div className="activity-form-success">Project record saved successfully.</div>
          )}

          <div className="activity-form-grid">
            <label>
              Project Name *
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                required
              />
            </label>

            {config.requiresProvince && (
              <label>
                Province *
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  required
                >
                  <option value="">Select province…</option>
                  {(provinces.data || []).map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </label>
            )}

            <label>
              Implementing Agency
              <input
                type="text"
                value={form.implementing_agency}
                onChange={(e) => updateField('implementing_agency', e.target.value)}
                placeholder="Lead implementing organization"
              />
            </label>

            <label>
              Donor Agency
              <input
                type="text"
                value={form.donor_agency}
                onChange={(e) => updateField('donor_agency', e.target.value)}
                placeholder="e.g. JICA, World Bank"
              />
            </label>

            <label>
              Contact Person
              <input
                type="text"
                value={form.contact_person}
                onChange={(e) => updateField('contact_person', e.target.value)}
              />
            </label>

            <label>
              Contact Phone
              <input
                type="text"
                value={form.contact_phone}
                onChange={(e) => updateField('contact_phone', e.target.value)}
              />
            </label>

            <label>
              Budget (SBD)
              <input
                type="number"
                value={form.budget}
                onChange={(e) => updateField('budget', e.target.value)}
                step="0.01"
                min="0"
              />
            </label>

            <label>
              Start Date *
              <input
                type="date"
                value={form.start_date}
                onChange={(e) => updateField('start_date', e.target.value)}
                required
              />
            </label>

            <label>
              End Date
              <input
                type="date"
                value={form.end_date}
                onChange={(e) => updateField('end_date', e.target.value)}
              />
            </label>

            <label>
              External URL
              <input
                type="url"
                value={form.external_url}
                onChange={(e) => updateField('external_url', e.target.value)}
                placeholder="https://"
              />
            </label>

            <label className="span-2">
              Description *
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                required
                placeholder="Project objectives, scope, deliverables, and coverage areas"
              />
            </label>
          </div>

          <button type="submit" className="header-login-btn" disabled={submitting}>
            {submitting ? 'Saving…' : `Save ${config.title.replace(/s$/, '')} Record`}
          </button>
        </form>
      ) : isStaff ? (
        <p className="portal-form-desc">
          You have view-only access. Contact a national administrator to enter or update projects.
        </p>
      ) : (
        <p className="portal-form-desc">
          Staff login is required to enter project records. Public users can view existing data below.
        </p>
      )}

      <section className="activity-records-section">
        <h4>{config.title} — Status Reference</h4>
        <p className="portal-form-desc">
          Each project shows type, implementing agency, donor, duration, and status.
          Staff can view and post comments on the current status.
        </p>
        {!canChangeStatus && isStaff && (
          <p className="portal-form-desc project-status-note">
            Project status can only be changed by administrators with Administration Manage permission.
          </p>
        )}
        <PageLoader loading={loading} error={error}>
          {!data || data.length === 0 ? (
            <p className="loading">{`No ${config.title.toLowerCase()} recorded`}</p>
          ) : (
            <div className="project-status-card-list">
              {data.map((project) => (
                <div key={project.id} className="project-status-card-wrap">
                  {project.provincial_portal_url && (
                    <Link to={project.provincial_portal_url} className="portal-project-link project-portal-link-top">
                      View in provincial portal →
                    </Link>
                  )}
                  <ProjectStatusCard
                    project={project}
                    canChangeStatus={canChangeStatus}
                    onStatusChange={handleStatusChange}
                  />
                </div>
              ))}
            </div>
          )}
        </PageLoader>
      </section>
    </div>
  )
}
