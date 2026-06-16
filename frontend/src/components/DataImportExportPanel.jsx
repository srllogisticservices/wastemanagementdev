import { useCallback, useEffect, useState } from 'react'
import { api, authStorage } from '../api'
import { useAuth } from '../context/AuthContext'
import { DataTable, PageLoader } from './common'

const FILE_FORMATS = [
  { value: 'csv', label: 'CSV (ECD standard)' },
  { value: 'pdf', label: 'PDF' },
  { value: 'xlsx', label: 'Excel (XLSX)' },
  { value: 'json', label: 'JSON' },
  { value: 'other', label: 'Other' },
]

function statusBadgeClass(status) {
  if (status === 'completed' || status === 'approved') return 'badge-active'
  if (status === 'awaiting_approval' || status === 'pending' || status === 'processing') return 'badge-planned'
  if (status === 'rejected' || status === 'failed') return 'badge-completed'
  return 'badge-planned'
}

export default function DataImportExportPanel() {
  const { hasPermission, user } = useAuth()
  const canSubmit = hasPermission('data_import_export.submit') || hasPermission('administration.manage')
  const canApprove = hasPermission('data_import_export.approve') || hasPermission('administration.manage')
  const isProvincial = user?.portal_scope === 'provincial'

  const [records, setRecords] = useState([])
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)

  const [importForm, setImportForm] = useState({
    template_code: '',
    file_format: 'csv',
    notes: '',
  })
  const [importFile, setImportFile] = useState(null)

  const [exportForm, setExportForm] = useState({
    template_code: '',
    file_format: 'csv',
    notes: '',
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [rows, tmpl] = await Promise.all([
        api.getImportExport(),
        api.getImportExportTemplates(),
      ])
      setRecords(rows || [])
      setTemplates(tmpl || [])
      setImportForm((f) => (f.template_code ? f : { ...f, template_code: tmpl?.[0]?.code || '' }))
      setExportForm((f) => (f.template_code ? f : { ...f, template_code: tmpl?.[0]?.code || '' }))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleImportSubmit = async (e) => {
    e.preventDefault()
    if (!canSubmit || !importFile || !importForm.template_code) return
    setActionLoading(true)
    setActionError(null)
    try {
      const formData = new FormData()
      formData.append('template_code', importForm.template_code)
      formData.append('file_format', importForm.file_format)
      formData.append('file', importFile)
      formData.append('notes', importForm.notes)
      await api.uploadImportExport(formData)
      setImportFile(null)
      setImportForm((f) => ({ ...f, notes: '' }))
      e.target.reset()
      await loadData()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  const handleExportSubmit = async (e) => {
    e.preventDefault()
    if (!canSubmit || !exportForm.template_code) return
    setActionLoading(true)
    setActionError(null)
    try {
      await api.requestImportExport({
        template_code: exportForm.template_code,
        file_format: exportForm.file_format,
        notes: exportForm.notes,
      })
      setExportForm((f) => ({ ...f, notes: '' }))
      await loadData()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  const handleApprove = async (id) => {
    if (!canApprove) return
    setActionLoading(true)
    setActionError(null)
    try {
      await api.approveImportExport(id)
      await loadData()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async (id) => {
    if (!canApprove) return
    const reason = window.prompt('Rejection reason (optional):') ?? ''
    setActionLoading(true)
    setActionError(null)
    try {
      await api.rejectImportExport(id, reason)
      await loadData()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  const handleDownloadTemplate = () => {
    if (!importForm.template_code) return
    const token = authStorage.getToken()
    const base = import.meta.env.VITE_API_URL || '/api'
    const url = `${base}/administration/import-export/download-template/?template_code=${importForm.template_code}`
    fetch(url, {
      headers: token ? { Authorization: `Token ${token}` } : {},
    })
      .then((res) => {
        if (!res.ok) throw new Error('Could not download template')
        return res.blob()
      })
      .then((blob) => {
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = `ecd_${importForm.template_code}_template.csv`
        link.click()
        URL.revokeObjectURL(link.href)
      })
      .catch((err) => setActionError(err.message))
  }

  const pending = records.filter((r) => r.status === 'awaiting_approval')

  if (!canSubmit && !canApprove) {
    return (
      <div className="import-export-readonly">
        <p className="portal-form-desc">
          Data import and export requires staff permissions. Contact your administrator.
        </p>
      </div>
    )
  }

  return (
    <div className="import-export-panel">
      <p className="portal-form-desc">
        Upload ECD standard templates (CSV, PDF, XLSX, JSON). Imports are validated and held
        in <strong>awaiting approval</strong> until a national administrator reviews and
        approves or rejects the file.
        {isProvincial && user?.province_code && (
          <>
            {' '}Every row in your CSV must use <strong>province_code = {user.province_code}</strong>
            {' '}({user.province_name}) or the import will be rejected.
          </>
        )}
      </p>

      {actionError && <div className="login-error">{actionError}</div>}

      <div className="grid-2 import-export-forms">
        {canSubmit && (
        <form className="import-export-form card" onSubmit={handleImportSubmit}>
          <h4>Import Data</h4>
          <label>
            ECD Template
            <select
              value={importForm.template_code}
              onChange={(e) => setImportForm({ ...importForm, template_code: e.target.value })}
              required
            >
              <option value="">Select template…</option>
              {templates.map((t) => (
                <option key={t.code} value={t.code}>{t.label}</option>
              ))}
            </select>
          </label>
          <label>
            File format
            <select
              value={importForm.file_format}
              onChange={(e) => setImportForm({ ...importForm, file_format: e.target.value })}
            >
              {FILE_FORMATS.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </label>
          <label>
            File
            <input
              type="file"
              accept=".csv,.pdf,.xlsx,.xls,.json"
              onChange={(e) => setImportFile(e.target.files?.[0] || null)}
              required
            />
          </label>
          <label>
            Notes for reviewer
            <textarea
              rows={2}
              value={importForm.notes}
              onChange={(e) => setImportForm({ ...importForm, notes: e.target.value })}
              placeholder="Optional context for the approving administrator"
            />
          </label>
          <div className="import-export-actions">
            <button type="button" className="header-info-btn" onClick={handleDownloadTemplate}>
              Download ECD CSV Template
            </button>
            <button type="submit" className="header-login-btn" disabled={actionLoading}>
              {actionLoading ? 'Submitting…' : 'Submit for Approval'}
            </button>
          </div>
        </form>
        )}

        {canSubmit && (
        <form className="import-export-form card" onSubmit={handleExportSubmit}>
          <h4>Export Data</h4>
          <label>
            ECD Template / Module
            <select
              value={exportForm.template_code}
              onChange={(e) => setExportForm({ ...exportForm, template_code: e.target.value })}
              required
            >
              <option value="">Select module…</option>
              {templates.map((t) => (
                <option key={t.code} value={t.code}>{t.label}</option>
              ))}
            </select>
          </label>
          <label>
            Export format
            <select
              value={exportForm.file_format}
              onChange={(e) => setExportForm({ ...exportForm, file_format: e.target.value })}
            >
              <option value="csv">CSV (ECD standard)</option>
            </select>
          </label>
          <label>
            Notes
            <textarea
              rows={2}
              value={exportForm.notes}
              onChange={(e) => setExportForm({ ...exportForm, notes: e.target.value })}
            />
          </label>
          <button type="submit" className="header-login-btn" disabled={actionLoading}>
            {actionLoading ? 'Requesting…' : 'Request Export (Awaiting Approval)'}
          </button>
        </form>
        )}
      </div>

      <PageLoader loading={loading} error={error}>
        {pending.length > 0 && (
          <div className="card import-export-pending">
            <h4>Awaiting Approval & Verification ({pending.length})</h4>
            <p className="portal-form-desc">
              Review validation results below, then approve to import/export or reject.
              {canApprove
                ? <> Logged in as <strong>{user?.name}</strong>.</>
                : ' National administrator approval is required to process submissions.'}
            </p>
            {pending.map((row) => (
              <div key={row.id} className="import-export-pending-item">
                <div className="import-export-pending-meta">
                  <strong>{row.operation_type}</strong> — {row.data_module}
                  <span className={`badge ${statusBadgeClass(row.status)}`}>{row.status_display || row.status}</span>
                </div>
                <div className="import-export-pending-details">
                  <span>File: {row.file_name || '—'}</span>
                  <span>Format: {row.file_format}</span>
                  <span>Submitted by: {row.username}</span>
                  <span>Rows: {row.records_count ?? 0}</span>
                </div>
                {row.notes && <p className="portal-form-desc">Notes: {row.notes}</p>}
                {row.validation_report?.provincial_scope?.active && (
                  <p className={`portal-form-desc${row.validation_report.provincial_scope.valid ? '' : ' import-export-errors'}`}>
                    Provincial check ({row.validation_report.provincial_scope.province_code}):{' '}
                    {row.validation_report.provincial_scope.message}
                    {' '}
                    ({row.validation_report.provincial_scope.rows_matched}/
                    {row.validation_report.provincial_scope.rows_checked} rows matched)
                  </p>
                )}
                {row.validation_report?.warnings?.length > 0 && (
                  <ul className="import-export-warnings">
                    {row.validation_report.warnings.map((w, i) => <li key={i}>{w}</li>)}
                  </ul>
                )}
                {row.validation_report?.errors?.length > 0 && (
                  <ul className="import-export-errors">
                    {row.validation_report.errors.map((err, i) => <li key={i}>{err}</li>)}
                  </ul>
                )}
                {row.validation_report?.preview_rows?.length > 0 && (
                  <details className="import-export-preview">
                    <summary>Preview first rows</summary>
                    <pre>{JSON.stringify(row.validation_report.preview_rows, null, 2)}</pre>
                  </details>
                )}
                <div className="import-export-actions">
                  {row.file && (
                    <button
                      type="button"
                      className="header-info-btn"
                      onClick={() => api.downloadImportExportFile(row.id, row.file_name)}
                    >
                      Download File
                    </button>
                  )}
                  {canApprove && (
                    <>
                      <button
                        type="button"
                        className="header-login-btn"
                        disabled={actionLoading}
                        onClick={() => handleApprove(row.id)}
                      >
                        Approve & Process
                      </button>
                      <button
                        type="button"
                        className="header-logout-btn"
                        disabled={actionLoading}
                        onClick={() => handleReject(row.id)}
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <DataTable
          columns={[
            { key: 'created_at', label: 'Date', render: (r) => new Date(r.created_at).toLocaleString() },
            { key: 'operation_type', label: 'Type' },
            { key: 'data_module', label: 'Module' },
            { key: 'file_format', label: 'Format' },
            {
              key: 'status',
              label: 'Status',
              render: (r) => (
                <span className={`badge ${statusBadgeClass(r.status)}`}>
                  {r.status_display || r.status}
                </span>
              ),
            },
            { key: 'records_count', label: 'Records' },
            { key: 'username', label: 'Submitted By' },
            { key: 'province_name', label: 'Province', render: (r) => r.province_name || 'National' },
            { key: 'approved_by_name', label: 'Reviewed By', render: (r) => r.approved_by_name || '—' },
            {
              key: 'actions',
              label: 'File',
              render: (r) => (
                r.file || r.status === 'completed'
                  ? (
                    <button
                      type="button"
                      className="header-info-btn"
                      onClick={() => api.downloadImportExportFile(r.id, r.file_name || 'export.csv')}
                    >
                      Download
                    </button>
                  )
                  : '—'
              ),
            },
          ]}
          rows={records}
          emptyMessage="No import/export records yet"
        />
      </PageLoader>
    </div>
  )
}
