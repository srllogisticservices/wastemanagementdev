import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import ProvincialScopeBanner from '../components/ProvincialScopeBanner'
import { useApi, DataTable, PageLoader } from '../components/common'

const DOCUMENT_CONFIG = [
  {
    key: 'ordinance',
    title: 'Ordinances',
    description: 'Provincial and national waste-related ordinances and legal instruments.',
  },
  {
    key: 'policy',
    title: 'Policies',
    description: 'Waste management policies and regulatory frameworks.',
  },
  {
    key: 'strategy',
    title: 'Strategies',
    description: 'Provincial and national waste management strategies and plans.',
  },
  {
    key: 'guideline',
    title: 'Guidelines',
    description: 'Operational guidelines and technical standards.',
  },
  {
    key: 'research_report',
    title: 'Research Reports',
    description: 'Studies, assessments, and research publications.',
  },
  {
    key: 'training_material',
    title: 'Training Materials',
    description: 'Training manuals, presentations, and educational resources.',
  },
]

const EMPTY_FORM = {
  title: '',
  description: '',
  author: '',
  published_date: '',
  file_url: '',
  is_public: true,
}

export default function Resources() {
  const { isProvincialPortalOnly, provinceName, isStaff, hasPermission } = useAuth()
  const canManage = hasPermission('resources.manage') || hasPermission('administration.manage')
  const [activeKey, setActiveKey] = useState(DOCUMENT_CONFIG[0].key)
  const [refreshKey, setRefreshKey] = useState(0)

  const activeConfig = DOCUMENT_CONFIG.find((c) => c.key === activeKey) || DOCUMENT_CONFIG[0]

  return (
    <div className="resources-page">
      <ProvincialScopeBanner />
      <div className="page-header portal-brand-header">
        <h2>Resources &amp; Documents</h2>
        <p>
          {isProvincialPortalOnly
            ? `${provinceName} — ordinances, policies, strategies, guidelines, research, and training materials`
            : 'Store and manage ordinances, policies, strategies, guidelines, research reports, and training materials by province'}
        </p>
      </div>

      <nav className="activity-type-tabs" aria-label="Document types">
        {DOCUMENT_CONFIG.map((cfg) => (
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

      <DocumentPanel
        key={`${activeKey}-${refreshKey}`}
        config={activeConfig}
        canManage={canManage && isStaff}
        hideProvinceCol={isProvincialPortalOnly}
        provinceName={provinceName}
        onSaved={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  )
}

function DocumentPanel({ config, canManage, hideProvinceCol, provinceName, onSaved }) {
  const { isProvincialPortalOnly, provinceId } = useAuth()
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [province, setProvince] = useState(isProvincialPortalOnly ? String(provinceId || '') : '')
  const [file, setFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  const fetchProvinces = useCallback(() => api.getProvinces(), [])
  const provinces = useApi(fetchProvinces)

  const fetchDocuments = useCallback(() => api.getDocuments(), [])
  const allDocuments = useApi(fetchDocuments)

  const records = useMemo(
    () => (allDocuments.data || []).filter((doc) => doc.document_type === config.key),
    [allDocuments.data, config.key],
  )

  useEffect(() => {
    setForm({ ...EMPTY_FORM })
    setFile(null)
    setSubmitError(null)
    setSubmitSuccess(false)
    if (isProvincialPortalOnly && provinceId) {
      setProvince(String(provinceId))
    }
  }, [config.key, isProvincialPortalOnly, provinceId])

  const columns = useMemo(() => {
    const cols = [
      { key: 'title', label: 'Title' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'author', label: 'Author' },
      { key: 'published_date', label: 'Published' },
      {
        key: 'file_download_url',
        label: 'File',
        render: (row) => (
          row.file_download_url
            ? <a href={row.file_download_url} target="_blank" rel="noreferrer">Download</a>
            : '—'
        ),
      },
      {
        key: 'is_public',
        label: 'Public',
        render: (row) => (row.is_public ? 'Yes' : 'Staff only'),
      },
    ]
    return cols.filter((col) => !(hideProvinceCol && col.provincialHide))
  }, [hideProvinceCol])

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setSubmitSuccess(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!canManage) return
    setSubmitting(true)
    setSubmitError(null)
    setSubmitSuccess(false)
    try {
      const formData = new FormData()
      formData.append('title', form.title)
      formData.append('document_type', config.key)
      formData.append('description', form.description)
      formData.append('author', form.author)
      formData.append('is_public', form.is_public ? 'true' : 'false')
      if (form.published_date) formData.append('published_date', form.published_date)
      if (form.file_url) formData.append('file_url', form.file_url)

      const assignedProvince = (isProvincialPortalOnly && provinceId) ? provinceId : province
      if (assignedProvince) {
        formData.append('province', String(assignedProvince))
      }

      if (file) formData.append('file', file)

      await api.createDocument(formData)
      setForm({ ...EMPTY_FORM })
      setFile(null)
      setSubmitSuccess(true)
      onSaved()
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const showProvince = !isProvincialPortalOnly && canManage

  return (
    <div className="card activity-panel">
      <h3>{config.title}</h3>
      <p className="portal-form-desc">{config.description}</p>

      {canManage ? (
        <form className="activity-form" onSubmit={handleSubmit}>
          <p className="portal-form-desc">
            Record {config.title.toLowerCase()} information below. You may attach an optional file
            {isProvincialPortalOnly ? ` for ${provinceName}` : ' and assign it to a province'}.
          </p>

          {isProvincialPortalOnly && provinceName && (
            <p className="portal-manage-note">
              <strong>Province:</strong> {provinceName} — assigned automatically from your staff account
            </p>
          )}

          {submitError && <div className="login-error">{submitError}</div>}
          {submitSuccess && (
            <div className="activity-form-success">Document saved successfully.</div>
          )}

          <div className="activity-form-grid">
            {showProvince && (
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

            <label className={showProvince ? '' : 'span-2'}>
              Title *
              <input
                type="text"
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                required
              />
            </label>

            <label>
              Author
              <input
                type="text"
                value={form.author}
                onChange={(e) => updateField('author', e.target.value)}
              />
            </label>

            <label>
              Published Date
              <input
                type="date"
                value={form.published_date}
                onChange={(e) => updateField('published_date', e.target.value)}
              />
            </label>

            <label className="span-2">
              Description
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
              />
            </label>

            <label>
              Upload File (optional)
              <input
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.zip"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </label>

            <label>
              External File URL (optional)
              <input
                type="url"
                value={form.file_url}
                onChange={(e) => updateField('file_url', e.target.value)}
                placeholder="https://..."
              />
            </label>

            <label>
              Public access
              <select
                value={form.is_public ? 'true' : 'false'}
                onChange={(e) => updateField('is_public', e.target.value === 'true')}
              >
                <option value="true">Yes — visible on public portal</option>
                <option value="false">No — staff only</option>
              </select>
            </label>
          </div>

          <button type="submit" className="header-login-btn" disabled={submitting}>
            {submitting ? 'Saving…' : `Save ${config.title}`}
          </button>
        </form>
      ) : (
        <p className="portal-form-desc">
          Staff with Resources or Administration permissions can add and manage documents here.
        </p>
      )}

      <section className="activity-records-section">
        <h4>{config.title} Records</h4>
        <PageLoader loading={allDocuments.loading} error={allDocuments.error}>
          <DataTable
            columns={columns}
            rows={records}
            emptyMessage={`No ${config.title.toLowerCase()} recorded`}
          />
        </PageLoader>
      </section>
    </div>
  )
}
