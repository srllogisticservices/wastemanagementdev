import { useCallback, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import StaffProfilesPanel from '../components/StaffProfilesPanel'
import { useApi, DataTable, PageLoader } from '../components/common'

const ADMIN_TABS = [
  { id: 'directory', label: 'Staff Directory' },
  { id: 'provincial', label: 'Provincial Staff Profiles' },
  { id: 'roles', label: 'Roles & Permissions' },
  { id: 'system', label: 'Audit & System' },
]

export default function Administration() {
  const { user, hasPermission } = useAuth()
  const [activeTab, setActiveTab] = useState(ADMIN_TABS[0].id)

  const fetchRoles = useCallback(() => api.getPortalRoles(), [])
  const fetchPermissions = useCallback(() => api.getPermissions(), [])
  const fetchAudit = useCallback(() => api.getAuditLogs(), [])
  const fetchSettings = useCallback(() => api.getSettings(), [])
  const fetchBackups = useCallback(() => api.getBackups(), [])

  const roles = useApi(fetchRoles)
  const permissions = useApi(fetchPermissions)
  const audit = useApi(fetchAudit)
  const settings = useApi(fetchSettings)
  const backups = useApi(fetchBackups)

  const canViewStaff = hasPermission('staff.view') || hasPermission('administration.view')
  const canManageStaff = hasPermission('staff.manage') || hasPermission('administration.manage')
  const canViewRoles = hasPermission('roles.view') || hasPermission('administration.view')
  const canViewSystem = hasPermission('administration.view')

  return (
    <div className="administration-page">
      <div className="page-header portal-brand-header">
        <h2>Administration</h2>
        <p>
          Staff profiles, roles, function access, audit logs, and system management —
          displayed in tabular format for ECD administrators.
        </p>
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
          <>
            <p className="portal-form-desc">Your function access:</p>
            <div className="permission-chips">
              {user.permissions.map((p) => (
                <span className="chip" key={p}>{p}</span>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="compliance-tabs" role="tablist" aria-label="Administration sections">
        {ADMIN_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`compliance-tab${activeTab === tab.id ? ' active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="compliance-group-panel" role="tabpanel">
        {activeTab === 'directory' && canViewStaff && (
          <AdminSection
            title="Staff Directory"
            description="All staff — name, employee ID, province, staff type, department, roles, and function access."
          >
            <StaffProfilesPanel mode="all" canManage={canManageStaff} />
          </AdminSection>
        )}

        {activeTab === 'provincial' && canViewStaff && (
          <AdminSection
            title="Provincial Staff Profiles"
            description="Provincial staff in tabular format. Administrators can add users and assign passwords."
          >
            <StaffProfilesPanel mode="provincial" canManage={canManageStaff} />
          </AdminSection>
        )}

        {activeTab === 'roles' && canViewRoles && (
          <>
            <AdminSection title="Roles" loading={roles.loading} error={roles.error}>
              <div className="admin-table-wrap">
                <DataTable
                  columns={[
                    { key: 'name', label: 'Role' },
                    { key: 'code', label: 'Code' },
                    { key: 'description', label: 'Description' },
                    {
                      key: 'permission_codes',
                      label: 'Function Access',
                      render: (r) => (
                        <div className="permission-chips table-permission-chips">
                          {(r.permission_codes || []).map((code) => (
                            <span className="chip" key={code}>{code}</span>
                          ))}
                        </div>
                      ),
                    },
                  ]}
                  rows={roles.data}
                  emptyMessage="No roles"
                />
              </div>
            </AdminSection>

            <AdminSection title="Permissions" loading={permissions.loading} error={permissions.error}>
              <div className="admin-table-wrap">
                <DataTable
                  columns={[
                    { key: 'module', label: 'Module' },
                    { key: 'code', label: 'Code' },
                    { key: 'name', label: 'Permission' },
                    { key: 'description', label: 'Description' },
                  ]}
                  rows={permissions.data}
                  emptyMessage="No permissions"
                />
              </div>
            </AdminSection>
          </>
        )}

        {activeTab === 'system' && canViewSystem && (
          <>
            <AdminSection title="Audit Logs" loading={audit.loading} error={audit.error}>
              <div className="admin-table-wrap">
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
              </div>
            </AdminSection>

            <AdminSection title="System Settings" loading={settings.loading} error={settings.error}>
              <div className="admin-table-wrap">
                <DataTable
                  columns={[
                    { key: 'key', label: 'Setting' },
                    { key: 'value', label: 'Value' },
                  ]}
                  rows={settings.data}
                  emptyMessage="No settings"
                />
              </div>
            </AdminSection>

            {hasPermission('administration.manage') && (
              <AdminSection title="Backup & Recovery" loading={backups.loading} error={backups.error}>
                <div className="admin-table-wrap">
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
                </div>
              </AdminSection>
            )}
          </>
        )}

        {activeTab === 'directory' && !canViewStaff && (
          <p className="portal-readonly-note">You do not have permission to view staff profiles.</p>
        )}
        {activeTab === 'provincial' && !canViewStaff && (
          <p className="portal-readonly-note">You do not have permission to view provincial staff profiles.</p>
        )}
        {activeTab === 'roles' && !canViewRoles && (
          <p className="portal-readonly-note">You do not have permission to view roles and permissions.</p>
        )}
        {activeTab === 'system' && !canViewSystem && (
          <p className="portal-readonly-note">You do not have permission to view system records.</p>
        )}
      </div>
    </div>
  )
}

function AdminSection({ title, description, loading, error, children }) {
  return (
    <div className="card admin-section-card">
      <h3>{title}</h3>
      {description && <p className="portal-form-desc">{description}</p>}
      {loading !== undefined || error ? (
        <PageLoader loading={loading} error={error}>{children}</PageLoader>
      ) : (
        children
      )}
    </div>
  )
}
