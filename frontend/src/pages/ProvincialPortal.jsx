import { useCallback, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import {
  PROVINCIAL_PORTAL_ACTIVITY_MODULES,
  PROVINCIAL_PORTAL_PROGRAM_MODULES,
  PROVINCIAL_PORTAL_PROJECT_TYPES,
  PROVINCIAL_PORTAL_SECTIONS,
} from '../portalStructure'
import { useAuth } from '../context/AuthContext'
import ProvincialScopeBanner from '../components/ProvincialScopeBanner'
import ProjectStatusCard from '../components/ProjectStatusCard'
import ProvincialStaffAccessCard from '../components/ProvincialStaffAccessCard'
import { useApi, DataTable, StatusBadge, PageLoader } from '../components/common'

const FACILITY_COLS = [
  { key: 'name', label: 'Facility' },
  { key: 'facility_type_display', label: 'Type' },
  { key: 'operator', label: 'Operator' },
  { key: 'status', label: 'Status' },
]

function getPortalRows(data, group, dataKey) {
  if (group === 'programs_planning') {
    return data?.programs_planning?.[dataKey] ?? data?.[dataKey] ?? []
  }
  if (group === 'waste_activities') {
    return data?.waste_activities?.[dataKey] ?? []
  }
  if (dataKey === 'projects') {
    return data?.programs_planning?.projects ?? data?.projects ?? []
  }
  return data?.[dataKey] ?? []
}

function filterProjectsByType(projects, projectType) {
  return (projects || []).filter((p) => p.project_type === projectType)
}

export default function ProvincialPortal() {
  const { user, isNationalStaff, hasPermission } = useAuth()
  const [searchParams] = useSearchParams()
  const provinceId = searchParams.get('province')

  const fetchPortal = useCallback(
    () => api.getProvincialPortal(isNationalStaff ? provinceId : undefined),
    [isNationalStaff, provinceId],
  )
  const { data, loading, error } = useApi(fetchPortal)

  const fetchProvinces = useCallback(() => api.getProvinces(), [])
  const { data: provinces } = useApi(fetchProvinces)

  const province = data?.province
  const provinceName = province?.name || user?.province_name || 'Provincial'
  const isCityCouncil = province?.code === 'HCC'
  const portalLabel = isCityCouncil ? 'City Council Portal' : 'Provincial Portal'
  const showProvincePicker = isNationalStaff && !provinceId

  const canManagePrograms = hasPermission('programs.manage') || hasPermission('administration.manage')
  const canManageProjects = hasPermission('projects.manage') || hasPermission('administration.manage')
  const canManage = hasPermission('provincial_portal.manage')
    || canManagePrograms
    || hasPermission('activities.manage')
    || hasPermission('facilities.manage')

  const sortedProvinces = useMemo(
    () => [...(provinces || [])].sort((a, b) => a.name.localeCompare(b.name)),
    [provinces],
  )

  const categories = data?.waste_categories || []
  const facilities = data?.facilities || []
  const portalProjects = getPortalRows(data, 'programs_planning', 'projects')
  const programsReadOnly = (data?.read_only_sections || []).includes('programs_planning')
    || data?.data_scope?.programs === 'all_provinces_read_only'
  const projectsReadOnly = (data?.read_only_sections || []).includes('projects')
    || data?.data_scope?.projects === 'all_provinces_read_only'
  const programCols = (mod) => {
    const base = mod.cols.map((col) => (
      col.key === 'status'
        ? { ...col, render: (r) => <StatusBadge status={r.status} /> }
        : col
    ))
    if (programsReadOnly && !base.some((c) => c.key === 'province_name')) {
      return [{ key: 'province_name', label: 'Province' }, ...base]
    }
    return base
  }

  if (showProvincePicker) {
    return (
      <div>
        <div className="page-header">
          <span className="provincial-portal-badge">System Administrator</span>
          <h2>Provincial Portals</h2>
          <p>
            Select a province to open its full portal — programs, waste categories, activities,
            and facilities. Use <code>?province=&lt;id&gt;</code> in the API for each portal.
          </p>
        </div>

        <div className="province-grid">
          {sortedProvinces.map((p) => (
            <Link
              key={p.id}
              to={`/provincial-portal?province=${p.id}`}
              className="card province-card province-portal-link"
            >
              <h3>{p.name}</h3>
              <p className="province-code">Code: {p.code}</p>
              <p className="province-desc">{p.description}</p>
              <span className="province-portal-cta">Open {p.name} portal →</span>
            </Link>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="provincial-portal-page">
      {!isNationalStaff && <ProvincialScopeBanner />}
      <div className="page-header provincial-portal-header">
        <div>
          <span className="provincial-portal-badge">
            {isNationalStaff ? 'Administrator View' : portalLabel}
          </span>
          <h2>{provinceName} Waste Management Portal</h2>
          <p>
            {isNationalStaff ? (
              <>
                Viewing <strong>{provinceName}</strong> portal
                {provinceId && <> (province id: {provinceId})</>}.
                {' '}<Link to="/provincial-portal">Choose another province</Link>
                {' or '}
                <Link to="/provinces">return to all provinces</Link>.
              </>
            ) : (
              <>
                <strong>{provinceName}</strong> — enter activities and facilities for your province.
                Programs and projects from all provinces are shown below as <strong>read-only</strong>.
              </>
            )}
          </p>
          {canManage && !programsReadOnly && (
            <p className="portal-manage-note">You have permission to manage forms for this province.</p>
          )}
          {programsReadOnly && (
            <p className="portal-readonly-note">
              Provincial data entry: activities &amp; facilities only. Programs &amp; projects are national read-only.
            </p>
          )}
        </div>
        {province && (
          <div className="card provincial-summary-card">
            <p className="province-code">Code: {province.code}</p>
            <p className="province-desc">{province.description}</p>
            <div className="province-meta">
              <span>{province.ward_count ?? 0} wards</span>
              <span className={province.is_active ? 'badge badge-active' : 'badge badge-completed'}>
                {province.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        )}
      </div>

      <nav className="portal-section-nav" aria-label="Provincial portal sections">
        {PROVINCIAL_PORTAL_SECTIONS.map((section) => (
          <a key={section.id} href={`#${section.anchor}`} className="portal-section-nav-link">
            {section.label}
          </a>
        ))}
      </nav>

      <PageLoader loading={loading} error={error}>
        <PortalSection
          id="programs-planning"
          title="Programs & Planning"
          description={
            programsReadOnly
              ? 'All provincial programs and projects nationwide — read-only reference'
              : 'Provincial ordinances, strategies, action plans, waste programs, and projects'
          }
        >
          {programsReadOnly && (
            <p className="portal-section-readonly-badge">Read-only · all provinces</p>
          )}
          {isNationalStaff && (canManagePrograms || canManageProjects) && (
            <p className="portal-admin-manage-note">
              National administrator:{' '}
              <Link to="/projects">Create &amp; edit programs &amp; projects</Link>
            </p>
          )}
          {PROVINCIAL_PORTAL_PROGRAM_MODULES.map((mod) => (
            <div className="card portal-form-card" key={mod.key}>
              <h3>{mod.label}</h3>
              <DataTable
                columns={programCols(mod)}
                rows={getPortalRows(data, 'programs_planning', mod.dataKey)}
                emptyMessage={`No ${mod.label.toLowerCase()} recorded`}
              />
            </div>
          ))}

          <div className="card portal-form-card" id="programs-projects">
            <h3>Projects &amp; Programs</h3>
            {projectsReadOnly && (
              <p className="portal-section-readonly-badge">Read-only · all provinces</p>
            )}
            <p className="portal-form-desc">
              National and provincial projects — type, implementing agency, donor, duration, and status.
            </p>
            {PROVINCIAL_PORTAL_PROJECT_TYPES.map((mod) => {
              const rows = filterProjectsByType(portalProjects, mod.filterType)
              return (
                <div className="portal-project-type-group" key={mod.key}>
                  <h4>{mod.label}</h4>
                  {rows.length === 0 ? (
                    <p className="portal-empty-hint">
                      No {mod.label.toLowerCase()} recorded
                    </p>
                  ) : (
                    <div className="project-status-card-list">
                      {rows.map((project) => (
                        <ProjectStatusCard
                          key={project.id}
                          project={project}
                          readOnly={projectsReadOnly}
                          highlightProvince={province?.name}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </PortalSection>

        <PortalSection
          id="waste-categories"
          title="Waste Categories"
          description="National classification framework — used when recording provincial waste activities"
        >
          <div className="grid-2">
            {categories.map((cat) => (
              <div className="card portal-form-card" key={cat.id}>
                <h3>{cat.name}</h3>
                <p className="portal-form-desc">{cat.description}</p>
                <ul className="category-list">
                  {(cat.subcategories || []).map((sub) => (
                    <li key={sub.id}>
                      <span>{sub.name}</span>
                      <span className="subcategory-tag">{sub.code}</span>
                    </li>
                  ))}
                  {(!cat.subcategories || cat.subcategories.length === 0) && (
                    <li><span className="portal-empty-hint">No sub-categories</span></li>
                  )}
                </ul>
              </div>
            ))}
            {categories.length === 0 && (
              <div className="card portal-form-card">
                <p className="portal-empty-hint">No waste categories configured</p>
              </div>
            )}
          </div>
        </PortalSection>

        <PortalSection
          id="waste-activities"
          title="Waste Activities"
          description={`Provincial records for ${provinceName} only — collection, disposal, recycling, composting, monitoring, and enforcement`}
        >
          {PROVINCIAL_PORTAL_ACTIVITY_MODULES.map((mod) => (
            <div className="card portal-form-card" key={mod.key}>
              <h3>{mod.label}</h3>
              <DataTable
                columns={mod.cols.map((col) => (
                  col.key === 'compliance_status'
                    ? { ...col, render: (r) => <StatusBadge status={r.compliance_status} /> }
                    : col
                ))}
                rows={getPortalRows(data, 'waste_activities', mod.dataKey)}
                emptyMessage={`No ${mod.label.toLowerCase()} records for ${provinceName}`}
              />
            </div>
          ))}
        </PortalSection>

        <PortalSection
          id="waste-facilities"
          title="Waste Facilities"
          description="Landfills, dumpsites, transfer stations, recycling centers, and collection points"
        >
          <div className="card portal-form-card">
            <DataTable
              columns={FACILITY_COLS.map((col) => (
                col.key === 'status'
                  ? { ...col, render: (r) => <StatusBadge status={r.status} /> }
                  : col
              ))}
              rows={facilities}
              emptyMessage={`No facilities recorded for ${provinceName}`}
            />
          </div>
        </PortalSection>

        {!showProvincePicker && (
          <section id="staff-access" className="portal-section">
            <ProvincialStaffAccessCard provinceName={provinceName} />
          </section>
        )}
      </PageLoader>
    </div>
  )
}

function PortalSection({ id, title, description, children }) {
  return (
    <section id={id} className="portal-section">
      <div className="portal-section-heading">
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {children}
    </section>
  )
}
