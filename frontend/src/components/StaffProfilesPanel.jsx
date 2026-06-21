import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { useApi, useRefreshableApi, DataTable, PageLoader } from './common'

const EMPTY_FORM = {
  username: '',
  password: '',
  first_name: '',
  last_name: '',
  employee_id: '',
  job_title: '',
  department: 'Environment and Conservation Division',
  staff_type: 'provincial',
  province: '',
  roles: [],
  is_active: true,
  email: '',
}

function joinList(items) {
  if (!items || items.length === 0) return '—'
  return items.join(', ')
}

function PermissionList({ codes }) {
  if (!codes || codes.length === 0) return '—'
  return (
    <div className="permission-chips table-permission-chips">
      {codes.map((code) => (
        <span className="chip" key={code}>{code}</span>
      ))}
    </div>
  )
}

export default function StaffProfilesPanel({ mode, canManage }) {
  const { isProvincialPortalOnly, provinceId } = useAuth()
  const provincialOnly = mode === 'provincial'
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  const fetchStaff = useCallback(() => api.getStaff(), [])
  const { data, loading, error, reload } = useRefreshableApi(fetchStaff)

  const fetchRoles = useCallback(() => api.getPortalRoles(), [])
  const rolesApi = useApi(fetchRoles)

  const fetchProvinces = useCallback(() => api.getProvinces(), [])
  const provincesApi = useApi(fetchProvinces)

  const rows = useMemo(() => {
    const all = data || []
    if (provincialOnly) {
      return all.filter((row) => row.staff_type === 'provincial')
    }
    return all
  }, [data, provincialOnly])

  useEffect(() => {
    setForm({
      ...EMPTY_FORM,
      staff_type: provincialOnly || isProvincialPortalOnly ? 'provincial' : 'provincial',
      province: isProvincialPortalOnly && provinceId ? String(provinceId) : '',
    })
    setEditingId(null)
    setSubmitError(null)
    setSubmitSuccess(false)
  }, [mode, isProvincialPortalOnly, provinceId])

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setSubmitSuccess(false)
  }

  const toggleRole = (roleId) => {
    const id = Number(roleId)
    setForm((prev) => ({
      ...prev,
      roles: prev.roles.includes(id)
        ? prev.roles.filter((r) => r !== id)
        : [...prev.roles, id],
    }))
    setSubmitSuccess(false)
  }

  const startEdit = (record) => {
    setEditingId(record.id)
    setForm({
      username: record.username || '',
      password: '',
      first_name: record.first_name || '',
      last_name: record.last_name || '',
      employee_id: record.employee_id || '',
      job_title: record.job_title || '',
      department: record.department || EMPTY_FORM.department,
      staff_type: record.staff_type || 'provincial',
      province: record.province ? String(record.province) : '',
      roles: record.role_ids || [],
      is_active: record.is_active !== false,
      email: record.email || '',
    })
    setSubmitError(null)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm({
      ...EMPTY_FORM,
      staff_type: provincialOnly || isProvincialPortalOnly ? 'provincial' : 'provincial',
      province: isProvincialPortalOnly && provinceId ? String(provinceId) : '',
    })
    setSubmitError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!canManage) return
    setSubmitting(true)
    setSubmitError(null)
    setSubmitSuccess(false)
    try {
      const payload = {
        username: form.username.trim(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        employee_id: form.employee_id.trim(),
        job_title: form.job_title.trim(),
        department: form.department.trim(),
        staff_type: provincialOnly || isProvincialPortalOnly ? 'provincial' : form.staff_type,
        roles: form.roles,
        is_active: form.is_active,
        email: form.email.trim(),
      }

      if (payload.staff_type === 'national' && !provincialOnly && !isProvincialPortalOnly) {
        payload.province = null
      } else {
        payload.province = isProvincialPortalOnly && provinceId
          ? Number(provinceId)
          : Number(form.province)
      }

      if (form.password.trim()) {
        payload.password = form.password
      } else if (!editingId) {
        throw new Error('Password is required when creating a new user.')
      }

      if (editingId) {
        await api.updateStaff(editingId, payload)
      } else {
        await api.createStaff(payload)
      }
      cancelEdit()
      setSubmitSuccess(true)
      reload()
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const directoryColumns = [
    { key: 'full_name', label: 'Name' },
    { key: 'employee_id', label: 'Employee ID' },
    { key: 'province_name', label: 'Province', render: (r) => r.province_name || 'National' },
    { key: 'staff_type_display', label: 'Staff Type' },
    { key: 'department', label: 'Department' },
    { key: 'role_names', label: 'Roles', render: (r) => joinList(r.role_names) },
    {
      key: 'permissions',
      label: 'Function Access',
      render: (r) => <PermissionList codes={r.permissions} />,
    },
  ]

  const provincialColumns = [
    { key: 'employee_id', label: 'Employee ID' },
    { key: 'full_name', label: 'Names' },
    { key: 'province_name', label: 'Province' },
    { key: 'job_title', label: 'Job Title' },
    { key: 'staff_type_display', label: 'Type' },
    { key: 'role_names', label: 'Roles', render: (r) => joinList(r.role_names) },
    { key: 'is_active', label: 'Active', render: (r) => (r.is_active ? 'Yes' : 'No') },
  ]

  const columns = provincialOnly ? provincialColumns : directoryColumns

  if (canManage) {
    columns.push({
      key: '_actions',
      label: 'Actions',
      render: (row) => (
        <button type="button" className="table-action-btn" onClick={() => startEdit(row)}>
          Edit
        </button>
      ),
    })
  }

  const roleOptions = rolesApi.data || []
  const provinceOptions = provincesApi.data || []
  const showProvinceField = provincialOnly || form.staff_type === 'provincial' || isProvincialPortalOnly

  return (
    <div className="admin-staff-panel">
      {canManage && (
        <form className="activity-form compliance-record-form" onSubmit={handleSubmit}>
          <h4>{editingId ? 'Edit Staff Profile' : 'Add Staff User'}</h4>
          <p className="portal-form-desc">
            {editingId
              ? 'Update profile details. Leave password blank to keep the current password.'
              : 'Create a portal login and assign roles and function access.'}
          </p>
          {submitError && <div className="login-error">{submitError}</div>}
          {submitSuccess && (
            <div className="activity-form-success">Staff profile saved.</div>
          )}
          <div className="activity-form-grid">
            <label>
              Username *
              <input
                type="text"
                value={form.username}
                onChange={(e) => updateField('username', e.target.value)}
                required
              />
            </label>
            <label>
              Password {editingId ? '' : '*'}
              <input
                type="password"
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                required={!editingId}
                placeholder={editingId ? 'Leave blank to keep current password' : ''}
                minLength={6}
              />
            </label>
            <label>
              First Name
              <input
                type="text"
                value={form.first_name}
                onChange={(e) => updateField('first_name', e.target.value)}
              />
            </label>
            <label>
              Last Name
              <input
                type="text"
                value={form.last_name}
                onChange={(e) => updateField('last_name', e.target.value)}
              />
            </label>
            <label>
              Employee ID *
              <input
                type="text"
                value={form.employee_id}
                onChange={(e) => updateField('employee_id', e.target.value)}
                required
              />
            </label>
            <label>
              Job Title *
              <input
                type="text"
                value={form.job_title}
                onChange={(e) => updateField('job_title', e.target.value)}
                required
              />
            </label>
            <label>
              Department
              <input
                type="text"
                value={form.department}
                onChange={(e) => updateField('department', e.target.value)}
              />
            </label>
            {!provincialOnly && !isProvincialPortalOnly && (
              <label>
                Staff Type *
                <select
                  value={form.staff_type}
                  onChange={(e) => updateField('staff_type', e.target.value)}
                >
                  <option value="provincial">Provincial Staff</option>
                  <option value="national">National Staff</option>
                </select>
              </label>
            )}
            {showProvinceField && (
              <label>
                Province *
                <select
                  value={form.province}
                  onChange={(e) => updateField('province', e.target.value)}
                  required
                  disabled={isProvincialPortalOnly}
                >
                  <option value="">Select province…</option>
                  {provinceOptions.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </label>
            )}
            <label>
              Email
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
              />
            </label>
            <label className="admin-active-toggle">
              Active
              <select
                value={form.is_active ? 'yes' : 'no'}
                onChange={(e) => updateField('is_active', e.target.value === 'yes')}
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </label>
            <div className="span-2 admin-role-picker">
              <span className="admin-role-picker-label">Assign Roles</span>
              <div className="permission-chips">
                {roleOptions.map((role) => (
                  <label key={role.id} className="chip admin-role-chip">
                    <input
                      type="checkbox"
                      checked={form.roles.includes(role.id)}
                      onChange={() => toggleRole(role.id)}
                    />
                    {role.name}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="form-actions-row">
            <button type="submit" className="header-login-btn" disabled={submitting}>
              {submitting ? 'Saving…' : editingId ? 'Update Profile' : 'Add User'}
            </button>
            {editingId && (
              <button type="button" className="header-login-btn secondary" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      <PageLoader loading={loading} error={error}>
        <div className="admin-table-wrap">
          <DataTable
            columns={columns}
            rows={rows}
            emptyMessage={provincialOnly ? 'No provincial staff profiles' : 'No staff profiles'}
          />
        </div>
      </PageLoader>
    </div>
  )
}
