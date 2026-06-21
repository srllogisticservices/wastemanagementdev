import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import { useApi, useRefreshableApi, DataTable, StatusBadge, PageLoader } from '../components/common'

const COMPLETED_STATUSES = new Set([
  'completed', 'repealed', 'suspended', 'archived', 'closed', 'lifted',
])

function recordLabel(record) {
  return record.title || record.name || record.licence_number || `Record #${record.id}`
}

function isRecordComplete(record) {
  return COMPLETED_STATUSES.has(record.status)
}

const PROGRAM_CONFIG = [
  {
    key: 'ordinances',
    label: 'Provincial Ordinances',
    fetch: () => api.getOrdinances(),
    create: (body) => api.createOrdinance(body),
    update: (id, body) => api.updateOrdinance(id, body),
    remove: (id) => api.deleteOrdinance(id),
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'province_name', label: 'Province' },
      { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, span: 2 },
      { name: 'ordinance_number', label: 'Ordinance Number', type: 'text' },
      { name: 'effective_date', label: 'Effective Date', type: 'date', required: true },
      { name: 'expiry_date', label: 'Expiry Date', type: 'date' },
      { name: 'status', label: 'Status', type: 'select', options: [
        { value: 'draft', label: 'Draft' },
        { value: 'active', label: 'Active' },
        { value: 'repealed', label: 'Repealed' },
      ] },
      { name: 'document_url', label: 'Document URL', type: 'url', span: 2 },
      { name: 'description', label: 'Description', type: 'textarea', required: true, span: 2 },
    ],
  },
  {
    key: 'strategies',
    label: 'Provincial Waste Strategies',
    fetch: () => api.getStrategies(),
    create: (body) => api.createStrategy(body),
    update: (id, body) => api.updateStrategy(id, body),
    remove: (id) => api.deleteStrategy(id),
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'province_name', label: 'Province' },
      { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, span: 2 },
      { name: 'start_date', label: 'Start Date', type: 'date', required: true },
      { name: 'end_date', label: 'End Date', type: 'date' },
      { name: 'status', label: 'Status', type: 'select', options: [
        { value: 'planned', label: 'Planned' },
        { value: 'active', label: 'Active' },
        { value: 'completed', label: 'Completed' },
      ] },
      { name: 'description', label: 'Description', type: 'textarea', required: true, span: 2 },
    ],
  },
  {
    key: 'action_plans',
    label: 'Provincial Action Plans',
    fetch: () => api.getActionPlans(),
    create: (body) => api.createActionPlan(body),
    update: (id, body) => api.updateActionPlan(id, body),
    remove: (id) => api.deleteActionPlan(id),
    columns: [
      { key: 'title', label: 'Title' },
      { key: 'province_name', label: 'Province' },
      { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    ],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true, span: 2 },
      { name: 'start_date', label: 'Start Date', type: 'date', required: true },
      { name: 'end_date', label: 'End Date', type: 'date' },
      { name: 'status', label: 'Status', type: 'select', options: [
        { value: 'planned', label: 'Planned' },
        { value: 'in_progress', label: 'In Progress' },
        { value: 'completed', label: 'Completed' },
        { value: 'on_hold', label: 'On Hold' },
      ] },
      { name: 'budget_allocated', label: 'Budget Allocated (SBD)', type: 'number' },
      { name: 'description', label: 'Description', type: 'textarea', required: true, span: 2 },
    ],
  },
  {
    key: 'waste_programs',
    label: 'Provincial Waste Programs',
    fetch: () => api.getWastePrograms(),
    create: (body) => api.createWasteProgram(body),
    update: (id, body) => api.updateWasteProgram(id, body),
    remove: (id) => api.deleteWasteProgram(id),
    columns: [
      { key: 'name', label: 'Program' },
      { key: 'province_name', label: 'Province' },
      { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    ],
    fields: [
      { name: 'name', label: 'Program Name', type: 'text', required: true, span: 2 },
      { name: 'start_date', label: 'Start Date', type: 'date', required: true },
      { name: 'end_date', label: 'End Date', type: 'date' },
      { name: 'status', label: 'Status', type: 'select', options: [
        { value: 'planned', label: 'Planned' },
        { value: 'active', label: 'Active' },
        { value: 'completed', label: 'Completed' },
        { value: 'suspended', label: 'Suspended' },
      ] },
      { name: 'budget', label: 'Budget (SBD)', type: 'number' },
      { name: 'description', label: 'Description', type: 'textarea', required: true, span: 2 },
    ],
  },
  {
    key: 'awareness',
    label: 'Awareness Programs',
    fetch: () => api.getAwarenessPrograms(),
    create: (body) => api.createAwarenessProgram(body),
    update: (id, body) => api.updateAwarenessProgram(id, body),
    remove: (id) => api.deleteAwarenessProgram(id),
    columns: [
      { key: 'name', label: 'Program' },
      { key: 'province_name', label: 'Province' },
      { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    ],
    fields: [
      { name: 'name', label: 'Program Name', type: 'text', required: true, span: 2 },
      { name: 'target_audience', label: 'Target Audience', type: 'text', span: 2 },
      { name: 'start_date', label: 'Start Date', type: 'date', required: true },
      { name: 'end_date', label: 'End Date', type: 'date' },
      { name: 'status', label: 'Status', type: 'select', options: [
        { value: 'planned', label: 'Planned' },
        { value: 'active', label: 'Active' },
        { value: 'completed', label: 'Completed' },
      ] },
      { name: 'description', label: 'Description', type: 'textarea', required: true, span: 2 },
    ],
  },
  {
    key: 'collection',
    label: 'Collection Programs',
    fetch: () => api.getCollectionPrograms(),
    create: (body) => api.createCollectionProgram(body),
    update: (id, body) => api.updateCollectionProgram(id, body),
    remove: (id) => api.deleteCollectionProgram(id),
    columns: [
      { key: 'name', label: 'Program' },
      { key: 'province_name', label: 'Province' },
      { key: 'collection_method', label: 'Method' },
      { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    ],
    fields: [
      { name: 'name', label: 'Program Name', type: 'text', required: true, span: 2 },
      { name: 'collection_method', label: 'Collection Method', type: 'select', options: [
        { value: 'door_to_door', label: 'Door to Door' },
        { value: 'curbside', label: 'Curbside' },
        { value: 'drop_off', label: 'Drop-off Point' },
        { value: 'community', label: 'Community Collection' },
        { value: 'other', label: 'Other' },
      ] },
      { name: 'frequency', label: 'Frequency', type: 'text' },
      { name: 'start_date', label: 'Start Date', type: 'date', required: true },
      { name: 'end_date', label: 'End Date', type: 'date' },
      { name: 'status', label: 'Status', type: 'select', options: [
        { value: 'planned', label: 'Planned' },
        { value: 'active', label: 'Active' },
        { value: 'completed', label: 'Completed' },
      ] },
      { name: 'description', label: 'Description', type: 'textarea', required: true, span: 2 },
    ],
  },
  {
    key: 'recycling',
    label: 'Recycling Programs',
    fetch: () => api.getRecyclingPrograms(),
    create: (body) => api.createRecyclingProgram(body),
    update: (id, body) => api.updateRecyclingProgram(id, body),
    remove: (id) => api.deleteRecyclingProgram(id),
    columns: [
      { key: 'name', label: 'Program' },
      { key: 'province_name', label: 'Province' },
      { key: 'recycling_type', label: 'Type' },
      { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    ],
    fields: [
      { name: 'name', label: 'Program Name', type: 'text', required: true, span: 2 },
      { name: 'recycling_type', label: 'Recycling Type', type: 'select', options: [
        { value: 'plastic', label: 'Plastic' },
        { value: 'paper', label: 'Paper' },
        { value: 'metal', label: 'Metal' },
        { value: 'glass', label: 'Glass' },
        { value: 'organic', label: 'Organic' },
        { value: 'e_waste', label: 'E-Waste' },
        { value: 'mixed', label: 'Mixed' },
      ] },
      { name: 'start_date', label: 'Start Date', type: 'date', required: true },
      { name: 'end_date', label: 'End Date', type: 'date' },
      { name: 'status', label: 'Status', type: 'select', options: [
        { value: 'planned', label: 'Planned' },
        { value: 'active', label: 'Active' },
        { value: 'completed', label: 'Completed' },
      ] },
      { name: 'description', label: 'Description', type: 'textarea', required: true, span: 2 },
    ],
  },
]

function emptyForm(fields) {
  return fields.reduce((acc, field) => {
    if (field.type === 'select' && field.options?.length) {
      acc[field.name] = field.options[0].value
    } else {
      acc[field.name] = ''
    }
    return acc
  }, {})
}

function recordToForm(record, fields) {
  const form = emptyForm(fields)
  fields.forEach((field) => {
    if (record[field.name] != null && record[field.name] !== '') {
      form[field.name] = record[field.name]
    }
  })
  return form
}

export default function ProgramsManagement({ canManage }) {
  const [activeKey, setActiveKey] = useState(PROGRAM_CONFIG[0].key)
  const activeConfig = PROGRAM_CONFIG.find((c) => c.key === activeKey) || PROGRAM_CONFIG[0]

  return (
    <div className="programs-management">
      <p className="portal-form-desc programs-intro">
        Select a program type, complete the form, and click <strong>Add to List</strong> to publish
        it to provincial portals. When a program is finished, set status to <strong>Completed</strong>
        (or Repealed for ordinances), then use <strong>Remove from List</strong>.
      </p>

      <nav className="activity-type-tabs" aria-label="Program categories">
        {PROGRAM_CONFIG.map((cfg) => (
          <button
            key={cfg.key}
            type="button"
            className={`activity-type-tab${activeKey === cfg.key ? ' active' : ''}`}
            onClick={() => setActiveKey(cfg.key)}
          >
            {cfg.label}
          </button>
        ))}
      </nav>

      <ProgramPanel key={activeConfig.key} config={activeConfig} canManage={canManage} />
    </div>
  )
}

function ProgramPanel({ config, canManage }) {
  const [form, setForm] = useState(() => emptyForm(config.fields))
  const [province, setProvince] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [removingId, setRemovingId] = useState(null)

  const fetchProvinces = useCallback(() => api.getProvinces(), [])
  const provinces = useApi(fetchProvinces, { enabled: canManage })

  const fetchRecords = useCallback(() => config.fetch(), [config])
  const { data, loading, error, reload } = useRefreshableApi(fetchRecords)

  useEffect(() => {
    setForm(emptyForm(config.fields))
    setProvince('')
    setEditingId(null)
    setSubmitError(null)
    setSubmitSuccess(false)
  }, [config.key, config.fields])

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setSubmitSuccess(false)
  }

  const startEdit = (record) => {
    setEditingId(record.id)
    setForm(recordToForm(record, config.fields))
    setProvince(record.province ? String(record.province) : '')
    setSubmitError(null)
    setSubmitSuccess(false)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyForm(config.fields))
    setProvince('')
    setSubmitError(null)
  }

  const handleRemove = async (record) => {
    const label = recordLabel(record)
    const complete = isRecordComplete(record)
    const message = complete
      ? `Remove "${label}" from the ${config.label} list? This cannot be undone.`
      : `"${label}" is not marked completed. Remove it from the list anyway?`
    if (!window.confirm(message)) return

    setRemovingId(record.id)
    setSubmitError(null)
    try {
      await config.remove(record.id)
      if (editingId === record.id) cancelEdit()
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
      const payload = { ...form, province: Number(province) }
      Object.keys(payload).forEach((key) => {
        if (payload[key] === '') payload[key] = null
      })
      if (editingId) {
        await config.update(editingId, payload)
      } else {
        await config.create(payload)
      }
      setForm(emptyForm(config.fields))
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

  const rowsWithActions = (data || []).map((row) => ({
    ...row,
    _actions: canManage ? (
      <div className="table-actions-cell">
        <button type="button" className="table-action-btn" onClick={() => startEdit(row)}>
          Edit
        </button>
        <button
          type="button"
          className="table-action-btn danger"
          onClick={() => handleRemove(row)}
          disabled={removingId === row.id}
        >
          {removingId === row.id ? 'Removing…' : 'Remove'}
        </button>
      </div>
    ) : null,
  }))

  const columns = canManage
    ? [...config.columns, { key: '_actions', label: 'Actions', render: (r) => r._actions }]
    : config.columns

  return (
    <div className="card activity-panel">
      <h3>{config.label}</h3>

      {canManage ? (
        <form className="activity-form" onSubmit={handleSubmit}>
          <p className="portal-form-desc">
            {editingId
              ? `Update this ${config.label.toLowerCase()} record.`
              : `Add a new ${config.label.toLowerCase()} record to the national program list.`}
          </p>
          {submitError && <div className="login-error">{submitError}</div>}
          {submitSuccess && (
            <div className="activity-form-success">
              {editingId ? 'Program updated successfully.' : 'Program added to the list.'}
            </div>
          )}
          <div className="activity-form-grid">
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
            {config.fields.map((field) => (
              <label key={field.name} className={field.span === 2 ? 'span-2' : undefined}>
                {field.label}{field.required ? ' *' : ''}
                {field.type === 'textarea' ? (
                  <textarea
                    rows={4}
                    value={form[field.name]}
                    onChange={(e) => updateField(field.name, e.target.value)}
                    required={field.required}
                  />
                ) : field.type === 'select' ? (
                  <select
                    value={form[field.name]}
                    onChange={(e) => updateField(field.name, e.target.value)}
                  >
                    {field.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type}
                    value={form[field.name]}
                    onChange={(e) => updateField(field.name, e.target.value)}
                    required={field.required}
                    step={field.type === 'number' ? '0.01' : undefined}
                    min={field.type === 'number' ? '0' : undefined}
                  />
                )}
              </label>
            ))}
          </div>
          <div className="form-actions-row">
            <button type="submit" className="header-login-btn" disabled={submitting}>
              {submitting ? 'Saving…' : editingId ? 'Update Record' : 'Add to List'}
            </button>
            {editingId && (
              <button type="button" className="header-login-btn secondary" onClick={cancelEdit}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      ) : (
        <p className="portal-form-desc">
          National administrator permission is required to add, edit, or remove programs.
        </p>
      )}

      <section className="activity-records-section">
        <h4>{config.label} — Program List</h4>
        <PageLoader loading={loading} error={error}>
          <DataTable
            columns={columns}
            rows={rowsWithActions}
            emptyMessage={`No ${config.label.toLowerCase()} in the list yet`}
          />
        </PageLoader>
      </section>
    </div>
  )
}
