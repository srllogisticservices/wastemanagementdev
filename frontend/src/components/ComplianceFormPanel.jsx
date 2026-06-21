import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import { emptyComplianceForm } from '../complianceFormConfig'
import { useAuth } from '../context/AuthContext'
import { useApi, useRefreshableApi, DataTable, PageLoader } from './common'

function buildFormData(form, fields, province, provinceMode) {
  const fd = new FormData()
  if (provinceMode !== 'none' && province) {
    fd.append('province', province)
  }
  fields.forEach((field) => {
    const value = form[field.name]
    if (field.type === 'file') {
      if (value instanceof File) fd.append(field.name, value)
      return
    }
    if (value !== '' && value != null) fd.append(field.name, value)
  })
  return fd
}

function recordToForm(record, fields) {
  const form = emptyComplianceForm(fields)
  fields.forEach((field) => {
    if (field.type === 'file') return
    if (record[field.name] != null && record[field.name] !== '') {
      form[field.name] = String(record[field.name])
    }
  })
  return form
}

function DocumentLink({ row }) {
  if (row.scan_file_url) {
    return (
      <a href={row.scan_file_url} target="_blank" rel="noopener noreferrer">
        View scan
      </a>
    )
  }
  if (row.external_url) {
    return (
      <a href={row.external_url} target="_blank" rel="noopener noreferrer">
        Open link
      </a>
    )
  }
  return '—'
}

export default function ComplianceFormPanel({ section, canManage }) {
  const { isProvincialPortalOnly, provinceId } = useAuth()
  const [form, setForm] = useState(() => emptyComplianceForm(section.fields))
  const [province, setProvince] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  const needsProvinceSelect = section.provinceMode !== 'none' && canManage
  const fetchProvinces = useCallback(
    () => (needsProvinceSelect ? api.getProvinces() : Promise.resolve([])),
    [needsProvinceSelect],
  )
  const provinces = useApi(fetchProvinces, { enabled: needsProvinceSelect })

  const fetchRecords = useCallback(() => section.fetch(), [section])
  const { data, loading, error, reload } = useRefreshableApi(fetchRecords)

  useEffect(() => {
    setForm(emptyComplianceForm(section.fields))
    setEditingId(null)
    setSubmitError(null)
    setSubmitSuccess(false)
    if (isProvincialPortalOnly && provinceId) {
      setProvince(String(provinceId))
    } else {
      setProvince('')
    }
  }, [section.key, isProvincialPortalOnly, provinceId, section.fields])

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setSubmitSuccess(false)
  }

  const startEdit = (record) => {
    setEditingId(record.id)
    setForm(recordToForm(record, section.fields))
    if (record.province) setProvince(String(record.province))
    setSubmitError(null)
    setSubmitSuccess(false)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyComplianceForm(section.fields))
    if (!isProvincialPortalOnly) setProvince('')
    else if (provinceId) setProvince(String(provinceId))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!canManage) return
    setSubmitting(true)
    setSubmitError(null)
    setSubmitSuccess(false)
    try {
      const fd = buildFormData(form, section.fields, province, section.provinceMode)
      if (editingId) {
        await api.updateComplianceRecord(section.apiPath, editingId, fd)
      } else {
        await api.createComplianceRecord(section.apiPath, fd)
      }
      setForm(emptyComplianceForm(section.fields))
      setEditingId(null)
      if (!isProvincialPortalOnly) setProvince('')
      setSubmitSuccess(true)
      reload()
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const tableCols = [
    ...section.cols,
    {
      key: 'document',
      label: 'Document',
      render: (row) => <DocumentLink row={row} />,
    },
    ...(canManage ? [{
      key: '_actions',
      label: '',
      render: (row) => (
        <button type="button" className="table-action-btn" onClick={() => startEdit(row)}>
          Edit
        </button>
      ),
    }] : []),
  ]

  return (
    <div className="card compliance-section">
      <h3>{section.title}</h3>

      {canManage ? (
        <form className="activity-form compliance-record-form" onSubmit={handleSubmit}>
          <p className="portal-form-desc">
            {editingId
              ? 'Update this compliance record. Upload a new scan to replace the stored file.'
              : 'Enter a new record for ECD. Attach a scan/PDF or document link where available.'}
          </p>
          {submitError && <div className="login-error">{submitError}</div>}
          {submitSuccess && (
            <div className="activity-form-success">Compliance record saved successfully.</div>
          )}
          <div className="activity-form-grid">
            {needsProvinceSelect && (
              <label>
                Province{section.provinceMode === 'required' ? ' *' : ''}
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  required={section.provinceMode === 'required'}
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
              <label
                key={field.name}
                className={field.span === 2 ? 'span-2' : undefined}
              >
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
                ) : field.type === 'file' ? (
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={(e) => updateField(field.name, e.target.files?.[0] || null)}
                  />
                ) : (
                  <input
                    type={field.type}
                    value={form[field.name]}
                    onChange={(e) => updateField(field.name, e.target.value)}
                    required={field.required}
                    step={field.step}
                    min={field.min}
                  />
                )}
              </label>
            ))}
          </div>
          <div className="form-actions-row">
            <button type="submit" className="header-login-btn" disabled={submitting}>
              {submitting ? 'Saving…' : editingId ? 'Update Record' : 'Save Record'}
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
          Staff with Compliance Manage permission can enter and update records here.
        </p>
      )}

      <section className="activity-records-section">
        <h4>{section.title} — Records</h4>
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
