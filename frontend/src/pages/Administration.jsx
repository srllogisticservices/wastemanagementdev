import { useCallback } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import { useApi, DataTable, PageLoader } from '../components/common'

export default function Administration() {
  const { user, hasPermission } = useAuth()

  const fetchStaff = useCallback(() => api.getStaff(), [])
  const fetchRoles = useCallback(() => api.getPortalRoles(), [])
  const fetchPermissions = useCallback(() => api.getPermissions(), [])
  const fetchAudit = useCallback(() => api.getAuditLogs(), [])
  const fetchSettings = useCallback(() => api.getSettings(), [])
  const fetchBackups = useCallback(() => api.getBackups(), [])

  const staff = useApi(fetchStaff)
  const roles = useApi(fetchRoles)
  const permissions = useApi(fetchPermissions)
  const audit = useApi(fetchAudit)
  const settings = useApi(fetchSettings)
  const backups = useApi(fetchBackups)

  return (
    <div>
      <div className="page-header portal-brand-header">
        <h2>Administration</h2>
        <p>Staff profiles, roles, permissions, audit logs, and system management</p>
      </div>

      <div className="card staff-session-card">
        <h3>Current Staff Session</h3>
        <div className="staff-session-grid">
          <div><span className="label">Name</span><strong>{user?.name}</strong></div>
          <div><span className="label">Employee ID</span><strong>{user?.employee_id || '—'}</strong></div>
          <div><span className="label">Province</span><strong>{user?.province_name || 'National'}</strong></div>
          <div><span className="label">Staff Type</span><strong>{user?.staff_type_display || '—'}</strong></div>
          <div><span className="label">Department</span><strong>{user?.department || '—'}</strong></div>
          <div><span className="label">Roles</span><strong>{user?.role}</strong></div>
        </div>
        {user?.permissions?.length > 0 && (
          <div className="permission-chips">
            {user.permissions.map((p) => (
              <span className="chip" key={p}>{p}</span>
            ))}
          </div>
        )}
      </div>

      {hasPermission('staff.view') && (
        <AdminSection title="Provincial Staff Profiles" loading={staff.loading} error={staff.error}>
          <DataTable
            columns={[
              { key: 'employee_id', label: 'Employee ID' },
              { key: 'full_name', label: 'Name' },
              { key: 'province_name', label: 'Province' },
              { key: 'job_title', label: 'Job Title' },
              { key: 'staff_type_display', label: 'Type' },
              { key: 'role_names', label: 'Roles', render: (r) => (r.role_names || []).join(', ') },
              { key: 'is_active', label: 'Active', render: (r) => r.is_active ? 'Yes' : 'No' },
            ]}
            rows={staff.data}
            emptyMessage="No staff profiles"
          />
        </AdminSection>
      )}

      {hasPermission('roles.view') && (
        <div className="grid-2">
          <AdminSection title="Roles" loading={roles.loading} error={roles.error}>
            <DataTable
              columns={[
                { key: 'name', label: 'Role' },
                { key: 'code', label: 'Code' },
                { key: 'description', label: 'Description' },
                {
                  key: 'permission_codes',
                  label: 'Permissions',
                  render: (r) => `${(r.permission_codes || []).length} assigned`,
                },
              ]}
              rows={roles.data}
              emptyMessage="No roles"
            />
          </AdminSection>

          <AdminSection title="Permissions" loading={permissions.loading} error={permissions.error}>
            <DataTable
              columns={[
                { key: 'module', label: 'Module' },
                { key: 'code', label: 'Code' },
                { key: 'name', label: 'Permission' },
              ]}
              rows={permissions.data}
              emptyMessage="No permissions"
            />
          </AdminSection>
        </div>
      )}

      {hasPermission('administration.view') && (
        <>
          <AdminSection title="Audit Logs" loading={audit.loading} error={audit.error}>
            <DataTable
              columns={[
                { key: 'timestamp', label: 'Time' },
                { key: 'action', label: 'Action' },
                { key: 'model_name', label: 'Model' },
                { key: 'username', label: 'User' },
              ]}
              rows={audit.data}
              emptyMessage="No audit logs"
            />
          </AdminSection>

          <div className="grid-2">
            <AdminSection title="System Settings" loading={settings.loading} error={settings.error}>
              <DataTable
                columns={[
                  { key: 'key', label: 'Setting' },
                  { key: 'value', label: 'Value' },
                ]}
                rows={settings.data}
                emptyMessage="No settings"
              />
            </AdminSection>
          </div>

          {hasPermission('administration.manage') && (
            <AdminSection title="Backup & Recovery" loading={backups.loading} error={backups.error}>
              <DataTable
                columns={[
                  { key: 'backup_name', label: 'Backup' },
                  { key: 'backup_type', label: 'Type' },
                  { key: 'status', label: 'Status' },
                  { key: 'created_at', label: 'Created' },
                ]}
                rows={backups.data}
                emptyMessage="No backup records"
              />
            </AdminSection>
          )}
        </>
      )}
    </div>
  )
}

function AdminSection({ title, loading, error, children }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <PageLoader loading={loading} error={error}>{children}</PageLoader>
    </div>
  )
}
