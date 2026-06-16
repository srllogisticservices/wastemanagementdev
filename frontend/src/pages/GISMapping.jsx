import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import ProvincialScopeBanner from '../components/ProvincialScopeBanner'
import { useApi, useRefreshableApi, fetchEmptyList, DataTable, PageLoader } from '../components/common'

const RISK_LEVELS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
]

const GIS_CONFIG = [
  {
    key: 'waste_site',
    title: 'Waste Sites',
    source: 'gis',
    locationType: 'waste_site',
    nameLabel: 'Site Name',
    columns: [
      { key: 'location_name', label: 'Site Name' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'ward_name', label: 'Ward' },
      { key: 'latitude', label: 'Latitude' },
      { key: 'longitude', label: 'Longitude' },
      { key: 'is_active', label: 'Active', render: (r) => (r.is_active ? 'Yes' : 'No') },
    ],
  },
  {
    key: 'collection_routes',
    title: 'Collection Routes',
    source: 'routes',
    columns: [
      { key: 'route_name', label: 'Route Name' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'frequency', label: 'Frequency' },
      { key: 'description', label: 'Description' },
      { key: 'is_active', label: 'Active', render: (r) => (r.is_active ? 'Yes' : 'No') },
    ],
  },
  {
    key: 'illegal_dumping',
    title: 'Illegal Dumping Sites',
    source: 'gis',
    locationType: 'illegal_dumping',
    nameLabel: 'Site Name',
    showRisk: true,
    columns: [
      { key: 'location_name', label: 'Site Name' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'ward_name', label: 'Ward' },
      { key: 'risk_level', label: 'Risk Level' },
      { key: 'latitude', label: 'Latitude' },
      { key: 'longitude', label: 'Longitude' },
      { key: 'description', label: 'Description' },
    ],
  },
  {
    key: 'recycling_facility',
    title: 'Recycling Facilities',
    source: 'gis',
    locationType: 'recycling_facility',
    nameLabel: 'Facility Name',
    columns: [
      { key: 'location_name', label: 'Facility Name' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'ward_name', label: 'Ward' },
      { key: 'latitude', label: 'Latitude' },
      { key: 'longitude', label: 'Longitude' },
      { key: 'is_active', label: 'Active', render: (r) => (r.is_active ? 'Yes' : 'No') },
    ],
  },
  {
    key: 'provincial_map',
    title: 'Provincial Maps',
    source: 'gis',
    locationType: 'provincial_map',
    nameLabel: 'Map Name',
    columns: [
      { key: 'location_name', label: 'Map Name' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'description', label: 'Description' },
      { key: 'latitude', label: 'Latitude' },
      { key: 'longitude', label: 'Longitude' },
      { key: 'is_active', label: 'Active', render: (r) => (r.is_active ? 'Yes' : 'No') },
    ],
  },
  {
    key: 'environmental_risk',
    title: 'Environmental Risk Areas',
    source: 'gis',
    locationType: 'environmental_risk',
    nameLabel: 'Area Name',
    showRisk: true,
    columns: [
      { key: 'location_name', label: 'Area Name' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'risk_level', label: 'Risk Level' },
      { key: 'latitude', label: 'Latitude' },
      { key: 'longitude', label: 'Longitude' },
      { key: 'description', label: 'Description' },
    ],
  },
]

const EMPTY_GIS_FORM = {
  location_name: '',
  ward: '',
  latitude: '',
  longitude: '',
  risk_level: 'medium',
  description: '',
  is_active: true,
}

const EMPTY_ROUTE_FORM = {
  route_name: '',
  frequency: '',
  description: '',
  is_active: true,
}

export default function GISMapping() {
  const { isProvincialPortalOnly, provinceName, isStaff } = useAuth()
  const [activeKey, setActiveKey] = useState(GIS_CONFIG[0].key)

  const activeConfig = GIS_CONFIG.find((c) => c.key === activeKey) || GIS_CONFIG[0]

  return (
    <div className="gis-mapping-page">
      <ProvincialScopeBanner />
      <div className="page-header portal-brand-header">
        <h2>GIS Mapping</h2>
        <p>
          {isProvincialPortalOnly
            ? `${provinceName} — record and view mapped waste sites, routes, and risk areas`
            : 'Record and view GIS locations, collection routes, and environmental mapping data'}
        </p>
      </div>

      <nav className="activity-type-tabs" aria-label="GIS categories">
        {GIS_CONFIG.map((cfg) => (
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

      <GisRecordsPanel
        config={activeConfig}
        hideProvinceCol={isProvincialPortalOnly}
        provinceName={provinceName}
        isStaff={isStaff}
      />
    </div>
  )
}

function GisRecordsPanel({ config, hideProvinceCol, provinceName, isStaff }) {
  const { isProvincialPortalOnly, provinceId } = useAuth()
  const isRoute = config.source === 'routes'

  const [gisForm, setGisForm] = useState({ ...EMPTY_GIS_FORM })
  const [routeForm, setRouteForm] = useState({ ...EMPTY_ROUTE_FORM })
  const [province, setProvince] = useState(isProvincialPortalOnly ? String(provinceId || '') : '')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  const effectiveProvinceId = isProvincialPortalOnly
    ? provinceId
    : (province ? Number(province) : null)

  const needsProvinces = isStaff && !isProvincialPortalOnly
  const fetchProvinces = useCallback(
    () => (needsProvinces ? api.getProvinces() : fetchEmptyList()),
    [needsProvinces],
  )
  const provinces = useApi(fetchProvinces, { enabled: needsProvinces })

  const needsWards = isStaff && Boolean(effectiveProvinceId)
  const fetchWards = useCallback(
    () => (effectiveProvinceId ? api.getWards(effectiveProvinceId) : fetchEmptyList()),
    [effectiveProvinceId],
  )
  const wards = useApi(fetchWards, { enabled: needsWards })

  const fetchRecords = useCallback(() => {
    if (config.source === 'routes') return api.getCollectionRoutes()
    if (config.locationType) return api.getGisLocationsByType(config.locationType)
    return fetchEmptyList()
  }, [config.source, config.locationType])

  const { data, loading, error, reload } = useRefreshableApi(fetchRecords)

  const wardOptions = wards.data || []

  useEffect(() => {
    setGisForm({ ...EMPTY_GIS_FORM })
    setRouteForm({ ...EMPTY_ROUTE_FORM })
    setSubmitError(null)
    setSubmitSuccess(false)
    if (isProvincialPortalOnly && provinceId) {
      setProvince(String(provinceId))
    }
  }, [config.key, isProvincialPortalOnly, provinceId])

  const columns = useMemo(
    () => config.columns.filter((col) => !(hideProvinceCol && col.provincialHide)),
    [config.columns, hideProvinceCol],
  )

  const updateGisField = (name, value) => {
    setGisForm((prev) => ({ ...prev, [name]: value }))
    setSubmitSuccess(false)
  }

  const updateRouteField = (name, value) => {
    setRouteForm((prev) => ({ ...prev, [name]: value }))
    setSubmitSuccess(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!isStaff) return
    setSubmitting(true)
    setSubmitError(null)
    setSubmitSuccess(false)
    try {
      if (isRoute) {
        const payload = {
          route_name: routeForm.route_name,
          frequency: routeForm.frequency,
          description: routeForm.description,
          is_active: routeForm.is_active,
        }
        if (isProvincialPortalOnly && provinceId) {
          payload.province = Number(provinceId)
        } else if (province) {
          payload.province = Number(province)
        }
        await api.createCollectionRoute(payload)
        setRouteForm({ ...EMPTY_ROUTE_FORM })
      } else {
        const payload = {
          location_name: gisForm.location_name,
          location_type: config.locationType,
          latitude: gisForm.latitude,
          longitude: gisForm.longitude,
          description: gisForm.description,
          is_active: gisForm.is_active,
        }
        if (isProvincialPortalOnly && provinceId) {
          payload.province = Number(provinceId)
        } else if (province) {
          payload.province = Number(province)
        }
        if (gisForm.ward) payload.ward = Number(gisForm.ward)
        if (config.showRisk) payload.risk_level = gisForm.risk_level
        await api.createGisLocation(payload)
        setGisForm({ ...EMPTY_GIS_FORM })
      }
      setSubmitSuccess(true)
      reload()
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="card activity-panel">
      <h3>{config.title}</h3>

      {isStaff ? (
        <form className="activity-form" onSubmit={handleSubmit}>
          <p className="portal-form-desc">
            Enter {config.title.toLowerCase()} GIS details below. Records are saved to the national database
            {hideProvinceCol ? ` for ${provinceName}` : ''}.
          </p>

          {submitError && <div className="login-error">{submitError}</div>}
          {submitSuccess && (
            <div className="activity-form-success">GIS record saved successfully.</div>
          )}

          <div className="activity-form-grid">
            {!isProvincialPortalOnly && (
              <label>
                Province *
                <select
                  value={province}
                  onChange={(e) => {
                    setProvince(e.target.value)
                    updateGisField('ward', '')
                  }}
                  required
                >
                  <option value="">Select province…</option>
                  {(provinces.data || []).map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </label>
            )}

            {isRoute ? (
              <>
                <label>
                  Route Name *
                  <input
                    type="text"
                    value={routeForm.route_name}
                    onChange={(e) => updateRouteField('route_name', e.target.value)}
                    required
                  />
                </label>
                <label>
                  Frequency
                  <input
                    type="text"
                    value={routeForm.frequency}
                    onChange={(e) => updateRouteField('frequency', e.target.value)}
                    placeholder="e.g. Weekly, Daily"
                  />
                </label>
                <label className="span-2">
                  Description
                  <textarea
                    rows={3}
                    value={routeForm.description}
                    onChange={(e) => updateRouteField('description', e.target.value)}
                    placeholder="Route coverage, wards served, vehicle type, etc."
                  />
                </label>
                <label>
                  Active
                  <select
                    value={routeForm.is_active ? 'true' : 'false'}
                    onChange={(e) => updateRouteField('is_active', e.target.value === 'true')}
                  >
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </label>
              </>
            ) : (
              <>
                <label>
                  {config.nameLabel || 'Location Name'} *
                  <input
                    type="text"
                    value={gisForm.location_name}
                    onChange={(e) => updateGisField('location_name', e.target.value)}
                    required
                  />
                </label>

                <label>
                  Ward
                  <select
                    value={gisForm.ward}
                    onChange={(e) => updateGisField('ward', e.target.value)}
                    disabled={!effectiveProvinceId}
                  >
                    <option value="">Select ward (optional)…</option>
                    {wardOptions.map((w) => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Latitude *
                  <input
                    type="number"
                    value={gisForm.latitude}
                    onChange={(e) => updateGisField('latitude', e.target.value)}
                    step="any"
                    required
                    placeholder="e.g. -8.7678000"
                  />
                </label>

                <label>
                  Longitude *
                  <input
                    type="number"
                    value={gisForm.longitude}
                    onChange={(e) => updateGisField('longitude', e.target.value)}
                    step="any"
                    required
                    placeholder="e.g. 160.7038000"
                  />
                </label>

                {config.showRisk && (
                  <label>
                    Risk Level *
                    <select
                      value={gisForm.risk_level}
                      onChange={(e) => updateGisField('risk_level', e.target.value)}
                      required
                    >
                      {RISK_LEVELS.map((r) => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                      ))}
                    </select>
                  </label>
                )}

                <label>
                  Active
                  <select
                    value={gisForm.is_active ? 'true' : 'false'}
                    onChange={(e) => updateGisField('is_active', e.target.value === 'true')}
                  >
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </label>

                <label className="span-2">
                  Description
                  <textarea
                    rows={3}
                    value={gisForm.description}
                    onChange={(e) => updateGisField('description', e.target.value)}
                    placeholder="Site notes, access, environmental conditions, map reference, etc."
                  />
                </label>
              </>
            )}
          </div>

          <button type="submit" className="header-login-btn" disabled={submitting}>
            {submitting ? 'Saving…' : `Save ${config.title.replace(/s$/, '')} Record`}
          </button>
        </form>
      ) : (
        <p className="portal-form-desc">
          Staff login is required to enter GIS records. Public users can view existing data below.
        </p>
      )}

      <section className="activity-records-section">
        <h4>{config.title} Records</h4>
        <PageLoader loading={loading} error={error}>
          <DataTable
            columns={columns}
            rows={data}
            emptyMessage={
              hideProvinceCol
                ? `No ${config.title.toLowerCase()} recorded for ${provinceName}`
                : `No ${config.title.toLowerCase()} recorded`
            }
          />
        </PageLoader>
      </section>
    </div>
  )
}
