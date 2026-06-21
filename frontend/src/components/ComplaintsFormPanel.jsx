import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import { emptyComplaintsForm } from '../complaintsFormConfig'
import { useAuth } from '../context/AuthContext'
import { useApi, useRefreshableApi, DataTable, StatusBadge, PageLoader } from './common'

function recordToForm(record, fields) {
  const form = emptyComplaintsForm(fields)
  fields.forEach((field) => {
    if (record[field.name] != null && record[field.name] !== '') {
      form[field.name] = String(record[field.name])
    }
  })
  return form
}

function truncate(text, max = 80) {
  if (!text) return '—'
  return text.length > max ? `${text.slice(0, max)}…` : text
}

export default function ComplaintsFormPanel({ section, canManage }) {
  const { isProvincialPortalOnly, provinceId } = useAuth()
  const [form, setForm] = useState(() => emptyComplaintsForm(section.fields))
  const [province, setProvince] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [removingId, setRemovingId] = useState(null)

  const needsProvince = section.provinceMode === 'required' && canManage
  const fetchProvinces = useCallback(
    () => (needsProvince ? api.getProvinces() : Promise.resolve([])),
    [needsProvince],
  )
  const provinces = useApi(fetchProvinces, { enabled: needsProvince })

  const fetchRecords = useCallback(() => section.fetch(), [section])
  const { data, loading, error, reload } = useRefreshableApi(fetchRecords)

  useEffect(() => {
    setForm(emptyComplaintsForm(section.fields))
    setEditingId(null)
    setSubmitError(null)
    setSubmitSuccess(false)
    if (isProvincialPortalOnly && provinceId) {
      setProvince(String(provinceId))
    } else {
      setProvince('')
    }
  }, [section.key, section.fields, isProvincialPortalOnly, provinceId])

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setSubmitSuccess(false)
  }

  const startEdit = (record) => {
    setEditingId(record.id)
    setForm(recordToForm(record, section.fields))
    if (record.province) setProvince(String(record.province))
    setSubmitError(null)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyComplaintsForm(section.fields))
    if (!isProvincialPortalOnly) setProvince('')
    else if (provinceId) setProvince(String(provinceId))
  }

  const handleRemove = async (record) => {
    const label = record.site_name || record.notice_number || record.description?.slice(0, 40) || `Record #${record.id}`
    if (!window.confirm(`Remove this record from ECD review (${label})? This cannot be undone.`)) return
    setRemovingId(record.id)
    try {
      await section.remove(record.id)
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
      const payload = { ...form }
      if (needsProvince) payload.province = Number(province)
      Object.keys(payload).forEach((key) => {
        if (payload[key] === '') payload[key] = null
      })
      if (editingId) {
        await section.update(editingId, payload)
      } else {
        await section.create(payload)
      }
      setForm(emptyComplaintsForm(section.fields))
      if (!isProvincialPortalOnly) setProvince('')
      setEditingId(null)
      setSubmitSuccess(true)
      reload()
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const tableCols = section.cols.map((col) => {
    if (col.key === 'status' || col.key === 'compliance_status') {
      return { ...col, render: (r) => <StatusBadge status={r[col.key]} /> }
    }
    if (col.key === 'description' || col.key === 'notes' || col.key === 'findings') {
      return { ...col, render: (r) => truncate(r[col.key]) }
    }
    return col
  })

  if (canManage) {
    tableCols.push({
      key: '_actions',
      label: 'Actions',
      render: (row) => (
        <div className="table-actions-cell">
          <button type="button" className="table-action-btn" onClick={() => startEdit(row)}>
            Review / Edit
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
      ),
    })
  }

  return (
    <div className="card compliance-section">
      <h3>{section.title}</h3>

      {canManage ? (
        <form className="activity-form compliance-record-form" onSubmit={handleSubmit}>
          <p className="portal-form-desc">
            {editingId
              ? 'Update this record for ECD review.'
              : 'Add a record to the ECD review list for this category.'}
          </p>
          {submitError && <div className="login-error">{submitError}</div>}
          {submitSuccess && (
            <div className="activity-form-success">Record saved for ECD review.</div>
          )}
          <div className="activity-form-grid">
            {needsProvince && (
              <label>
                Province *
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  required
                  disabled={isProvincialPortalOnly}
                >
                  <option value="">Select province…</option>
                  {(provinces.data || []).map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </label>
            )}
            {section.fields.map((field) => (
              <label key={field.name} className={field.span === 2 ? 'span-2' : undefined}>
                {field.label}{field.required ? ' *' : ''}
                {field.type === 'textarea' ? (
                  <textarea
                    rows={3}
                    value={form[field.name]}
                    onChange={(e) => updateField(field.name, e.target.value)}
                    required={field.required}
                  />
                ) : field.type === 'select' ? (
                  <select
                    value={form[field.name]}
                    onChange={(e) => updateField(field.name, e.target.value)}
                    required={field.required}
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
                    step={field.step}
                    min={field.min}
                    max={field.max}
                  />
                )}
              </label>
            ))}
          </div>
          <div className="form-actions-row">
            <button type="submit" className="header-login-btn" disabled={submitting}>
              {submitting ? 'Saving…' : editingId ? 'Update Record' : 'Add to ECD Review'}
            </button>
            {editingId && (
              <button type="button" className="header-login-btn secondary" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
      ) : (
        <p className="portal-form-desc">
          ECD staff can review and manage records in this section after login.
        </p>
      )}

      <section className="activity-records-section">
        <h4>{section.title} — Records for ECD Review</h4>
        <PageLoader loading={loading} error={error}>
          <DataTable
            columns={tableCols}
            rows={data || []}
            emptyMessage={`No ${section.title.toLowerCase()} records yet`}
          />
        </PageLoader>
      </section>
    </div>
  )
}
