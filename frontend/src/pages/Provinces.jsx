import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { SOLOMON_PROVINCES } from '../portalStructure'
import { useAuth } from '../context/AuthContext'
import { useApi, DataTable, StatusBadge, PageLoader } from '../components/common'

const PROVINCIAL_MODULES = [
  { key: 'ordinances', label: 'Provincial Ordinances', fetch: () => api.getOrdinances(), cols: [
    { key: 'title', label: 'Title' }, { key: 'province_name', label: 'Province' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ]},
  { key: 'strategies', label: 'Provincial Waste Strategies', fetch: () => api.getStrategies(), cols: [
    { key: 'title', label: 'Title' }, { key: 'province_name', label: 'Province' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ]},
  { key: 'action-plans', label: 'Provincial Action Plans', fetch: () => api.getActionPlans(), cols: [
    { key: 'title', label: 'Title' }, { key: 'province_name', label: 'Province' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ]},
  { key: 'programs', label: 'Provincial Waste Programs', fetch: () => api.getWastePrograms(), cols: [
    { key: 'name', label: 'Program' }, { key: 'province_name', label: 'Province' },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ]},
  { key: 'awareness', label: 'Awareness Programs', fetch: () => api.getAwarenessPrograms(), cols: [
    { key: 'name', label: 'Program' }, { key: 'province_name', label: 'Province' },
  ]},
  { key: 'collection', label: 'Collection Programs', fetch: () => api.getCollectionPrograms(), cols: [
    { key: 'name', label: 'Program' }, { key: 'province_name', label: 'Province' },
    { key: 'collection_method', label: 'Method' },
  ]},
  { key: 'recycling', label: 'Recycling Programs', fetch: () => api.getRecyclingPrograms(), cols: [
    { key: 'name', label: 'Program' }, { key: 'province_name', label: 'Province' },
    { key: 'recycling_type', label: 'Type' },
  ]},
]

export default function Provinces() {
  const { isNationalStaff, hasPermission } = useAuth()
  const canViewPortal = isNationalStaff && (
    hasPermission('provinces.view')
    || hasPermission('provincial_portal.view')
    || hasPermission('administration.view')
  )
  const fetchProvinces = useCallback(() => api.getProvinces(), [])
  const { data: provinces, loading, error } = useApi(fetchProvinces)

  return (
    <div>
      <div className="page-header portal-brand-header">
        <h2>Provinces</h2>
        <p>
          Solomon Islands provincial and city council waste management — {SOLOMON_PROVINCES.length} portals.
          {canViewPortal && ' System administrators can open each provincial portal for detailed forms.'}
        </p>
      </div>

      <PageLoader loading={loading} error={error}>
        <div className="province-grid">
          {(provinces || []).map((p) => (
            <div className="card province-card" key={p.id}>
              <h3>{p.name}</h3>
              <p className="province-code">Code: {p.code}</p>
              <p className="province-desc">{p.description}</p>
              <div className="province-meta">
                <span>{p.ward_count ?? 0} wards</span>
                <span className={p.is_active ? 'badge badge-active' : 'badge badge-completed'}>
                  {p.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              {canViewPortal && (
                <Link to={`/provincial-portal?province=${p.id}`} className="province-portal-btn">
                  View {p.name} Portal
                </Link>
              )}
            </div>
          ))}
        </div>

        {PROVINCIAL_MODULES.map((mod) => (
          <ProvinceModuleSection key={mod.key} module={mod} />
        ))}
      </PageLoader>
    </div>
  )
}

function ProvinceModuleSection({ module }) {
  const fetcher = useCallback(() => module.fetch(), [module])
  const { data, loading, error } = useApi(fetcher)

  if (loading) return <div className="card"><h3>{module.label}</h3><p className="loading">Loading...</p></div>
  if (error) return null

  return (
    <div className="card">
      <h3>{module.label}</h3>
      <DataTable columns={module.cols} rows={data} emptyMessage={`No ${module.label.toLowerCase()} recorded`} />
    </div>
  )
}
