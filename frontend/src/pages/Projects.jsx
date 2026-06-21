import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import ProjectStatusCard from '../components/ProjectStatusCard'
import ProgramsManagement from './ProgramsManagement'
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
  const [pageTab, setPageTab] = useState('projects')
  const [activeKey, setActiveKey] = useState(PROJECT_CONFIG[0].key)

  const activeConfig = PROJECT_CONFIG.find((c) => c.key === activeKey) || PROJECT_CONFIG[0]
  const canManageProjects = hasPermission('projects.manage') || hasPermission('administration.manage')
  const canManagePrograms = hasPermission('programs.manage') || hasPermission('administration.manage')
  const canChangeStatus = hasPermission('administration.manage')

  return (
    <div className="projects-page">
      <div className="page-header portal-brand-header">
        <h2>Programs &amp; Projects</h2>
        <p>
          National administrators can add provincial programs and projects to the lists below,
          edit records, and remove completed items. Provincial projects appear in their
          respective provincial portals. Only administrators can change project status.
        </p>
      </div>

      <nav className="activity-type-tabs" aria-label="Programs and projects">
        <button
          type="button"
          className={`activity-type-tab${pageTab === 'programs' ? ' active' : ''}`}
          onClick={() => setPageTab('programs')}
        >
          Programs
        </button>
        <button
          type="button"
          className={`activity-type-tab${pageTab === 'projects' ? ' active' : ''}`}
          onClick={() => setPageTab('projects')}
        >
          Projects
        </button>
      </nav>

      {pageTab === 'programs' ? (
        <ProgramsManagement canManage={canManagePrograms} />
      ) : (
        <>
          <p className="portal-form-desc projects-intro">
            Select a project category: J-JRISMS (J-PRISM 3), Provincial, Donor, Community,
            or Awareness Campaigns. Each category maintains its own project list.
          </p>
          <nav className="activity-type-tabs activity-type-tabs-nested" aria-label="Project categories">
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
            canManage={canManageProjects}
            canChangeStatus={canChangeStatus}
          />
        </>
      )}
    </div>
  )
}

function ProjectPanel({ config, isStaff, canManage, canChangeStatus }) {
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [province, setProvince] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [removingId, setRemovingId] = useState(null)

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
    setEditingId(null)
    setSubmitError(null)
    setSubmitSuccess(false)
  }, [config.key])

  const startEdit = (project) => {
    setEditingId(project.id)
    setForm({
      name: project.name || '',
      description: project.description || '',
      implementing_agency: project.implementing_agency || '',
      donor_agency: project.donor_agency || '',
      contact_person: project.contact_person || '',
      contact_phone: project.contact_phone || '',
      external_url: project.external_url || '',
      budget: project.budget != null ? String(project.budget) : '',
      start_date: project.start_date || '',
      end_date: project.end_date || '',
    })
    setProvince(project.province ? String(project.province) : '')
    setSubmitError(null)
    setSubmitSuccess(false)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm({ ...EMPTY_FORM })
    setProvince('')
    setSubmitError(null)
  }

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setSubmitSuccess(false)
  }

  const handleStatusChange = useCallback(async (id, status) => {
    await api.updateProjectStatus(id, status)
    reload()
  }, [reload])

  const handleRemove = async (project) => {
    const complete = ['completed', 'suspended'].includes(project.status)
    const message = complete
      ? `Remove "${project.name}" from the ${config.title} list? This cannot be undone.`
      : `"${project.name}" is not marked completed. Remove it from the list anyway?`
    if (!window.confirm(message)) return

    setRemovingId(project.id)
    setSubmitError(null)
    try {
      await api.deleteProject(project.id)
      if (editingId === project.id) cancelEdit()
      reload()
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setRemovingId(null)
    }
  }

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
      if (editingId) {
        await api.updateProject(editingId, payload)
      } else {
        await api.createProject(payload)
      }
      setForm({ ...EMPTY_FORM })
      setProvince('')
      setEditingId(null)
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
            {editingId
              ? 'Update the selected project below.'
              : <>Complete the form and click <strong>Add to List</strong>. New projects are saved as <strong>Planned</strong> until an administrator updates the status. When finished, set status to <strong>Completed</strong> and use <strong>Remove from List</strong>.</>}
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

          <div className="form-actions-row">
            <button type="submit" className="header-login-btn" disabled={submitting}>
              {submitting ? 'Saving…' : editingId ? 'Update Project' : 'Add to List'}
            </button>
            {editingId && (
              <button type="button" className="header-login-btn secondary" onClick={cancelEdit}>
                Cancel Edit
              </button>
            )}
          </div>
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
        <h4>{config.title} — Project List</h4>
        <p className="portal-form-desc">
          Projects in this category with implementing agency, donor, duration, and status.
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
                  {canManage && (
                    <div className="project-card-actions">
                      <button
                        type="button"
                        className="table-action-btn"
                        onClick={() => startEdit(project)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="table-action-btn danger"
                        onClick={() => handleRemove(project)}
                        disabled={removingId === project.id}
                      >
                        {removingId === project.id ? 'Removing…' : 'Remove from List'}
                      </button>
                    </div>
                  )}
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
