import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import ProvincialScopeBanner from '../components/ProvincialScopeBanner'
import { useApi, DataTable, PageLoader } from '../components/common'

const FACILITY_STATUSES = [
  { value: 'operational', label: 'Operational' },
  { value: 'under_construction', label: 'Under Construction' },
  { value: 'closed', label: 'Closed' },
  { value: 'decommissioned', label: 'Decommissioned' },
]

const FACILITY_CONFIG = [
  {
    key: 'landfill',
    title: 'Landfills',
    facilityType: 'landfill',
    columns: [
      { key: 'name', label: 'Facility Name' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'ward_name', label: 'Ward' },
      { key: 'capacity_tons', label: 'Capacity (tons)' },
      { key: 'operator', label: 'Operator' },
      { key: 'status', label: 'Status' },
      { key: 'commissioned_date', label: 'Record Date' },
    ],
  },
  {
    key: 'dumpsite',
    title: 'Dumpsites',
    facilityType: 'dumpsite',
    columns: [
      { key: 'name', label: 'Facility Name' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'ward_name', label: 'Ward' },
      { key: 'capacity_tons', label: 'Capacity (tons)' },
      { key: 'operator', label: 'Operator' },
      { key: 'status', label: 'Status' },
    ],
  },
  {
    key: 'transfer_station',
    title: 'Transfer Stations',
    facilityType: 'transfer_station',
    columns: [
      { key: 'name', label: 'Facility Name' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'ward_name', label: 'Ward' },
      { key: 'capacity_tons', label: 'Capacity (tons)' },
      { key: 'operator', label: 'Operator' },
      { key: 'status', label: 'Status' },
    ],
  },
  {
    key: 'recycling_center',
    title: 'Recycling Centers',
    facilityType: 'recycling_center',
    columns: [
      { key: 'name', label: 'Facility Name' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'ward_name', label: 'Ward' },
      { key: 'capacity_tons', label: 'Capacity (tons)' },
      { key: 'operator', label: 'Operator' },
      { key: 'status', label: 'Status' },
    ],
  },
  {
    key: 'compost_facility',
    title: 'Compost Facilities',
    facilityType: 'compost_facility',
    columns: [
      { key: 'name', label: 'Facility Name' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'ward_name', label: 'Ward' },
      { key: 'capacity_tons', label: 'Capacity (tons)' },
      { key: 'operator', label: 'Operator' },
      { key: 'status', label: 'Status' },
    ],
  },
  {
    key: 'collection_point',
    title: 'Waste Collection Points',
    facilityType: 'collection_point',
    columns: [
      { key: 'name', label: 'Facility Name' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'ward_name', label: 'Ward' },
      { key: 'operator', label: 'Operator' },
      { key: 'status', label: 'Status' },
    ],
  },
]

const EMPTY_FORM = {
  name: '',
  ward: '',
  capacity_tons: '',
  operator: '',
  status: 'operational',
  commissioned_date: '',
  description: '',
}

export default function Facilities() {
  const { isProvincialPortalOnly, provinceName, isStaff } = useAuth()
  const [activeKey, setActiveKey] = useState(FACILITY_CONFIG[0].key)
  const [refreshKey, setRefreshKey] = useState(0)

  const activeConfig = FACILITY_CONFIG.find((c) => c.key === activeKey) || FACILITY_CONFIG[0]

  return (
    <div className="facilities-page">
      <ProvincialScopeBanner />
      <div className="page-header portal-brand-header">
        <h2>Waste Facilities</h2>
        <p>
          {isProvincialPortalOnly
            ? `${provinceName} — record and view provincial waste facilities`
            : 'Record landfills, dumpsites, transfer stations, and other waste facilities across provinces'}
        </p>
      </div>

      <nav className="activity-type-tabs" aria-label="Facility types">
        {FACILITY_CONFIG.map((cfg) => (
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

      <FacilityPanel
        key={`${activeKey}-${refreshKey}`}
        config={activeConfig}
        hideProvinceCol={isProvincialPortalOnly}
        provinceName={provinceName}
        isStaff={isStaff}
        onSaved={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  )
}

function FacilityPanel({ config, hideProvinceCol, provinceName, isStaff, onSaved }) {
  const { isProvincialPortalOnly, provinceId } = useAuth()
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [province, setProvince] = useState(isProvincialPortalOnly ? String(provinceId || '') : '')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  const fetchProvinces = useCallback(() => api.getProvinces(), [])
  const fetchWards = useCallback(() => api.getWards(), [])
  const provinces = useApi(fetchProvinces)
  const wards = useApi(fetchWards)

  const fetchRecords = useCallback(
    () => api.getFacilitiesByType(config.facilityType),
    [config.facilityType],
  )
  const records = useApi(fetchRecords)

  const effectiveProvinceId = isProvincialPortalOnly ? provinceId : (province ? Number(province) : null)

  const wardOptions = useMemo(() => {
    if (!effectiveProvinceId || !wards.data) return []
    return wards.data.filter((w) => w.province === effectiveProvinceId)
  }, [wards.data, effectiveProvinceId])

  useEffect(() => {
    setForm({ ...EMPTY_FORM })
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

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setSubmitSuccess(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!isStaff) return
    setSubmitting(true)
    setSubmitError(null)
    setSubmitSuccess(false)
    try {
      const payload = {
        name: form.name,
        facility_type: config.facilityType,
        operator: form.operator,
        status: form.status,
        description: form.description,
      }
      if (isProvincialPortalOnly && provinceId) {
        payload.province = Number(provinceId)
      } else if (province) {
        payload.province = Number(province)
      }
      if (form.ward) payload.ward = Number(form.ward)
      if (form.capacity_tons !== '') payload.capacity_tons = Number(form.capacity_tons)
      if (form.commissioned_date) {
        payload.commissioned_date = form.commissioned_date
      } else {
        setSubmitError('Record date is required for reporting and trend analysis.')
        setSubmitting(false)
        return
      }

      await api.createFacility(payload)
      setForm({ ...EMPTY_FORM })
      setSubmitSuccess(true)
      onSaved()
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
            Enter {config.title.toLowerCase()} details below. Records are saved to the national database
            {isProvincialPortalOnly ? ` for ${provinceName}` : ''}.
          </p>

          {submitError && <div className="login-error">{submitError}</div>}
          {submitSuccess && (
            <div className="activity-form-success">Facility record saved successfully.</div>
          )}

          <div className="activity-form-grid">
            {!isProvincialPortalOnly && (
              <label>
                Province *
                <select
                  value={province}
                  onChange={(e) => {
                    setProvince(e.target.value)
                    updateField('ward', '')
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

            <label>
              Facility Name *
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                required
                placeholder={`e.g. ${config.title.replace(/s$/, '')} name`}
              />
            </label>

            <label>
              Ward
              <select
                value={form.ward}
                onChange={(e) => updateField('ward', e.target.value)}
                disabled={!effectiveProvinceId}
              >
                <option value="">Select ward (optional)…</option>
                {wardOptions.map((w) => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </label>

            <label>
              Capacity (tons)
              <input
                type="number"
                value={form.capacity_tons}
                onChange={(e) => updateField('capacity_tons', e.target.value)}
                step="0.01"
                min="0"
              />
            </label>

            <label>
              Operator
              <input
                type="text"
                value={form.operator}
                onChange={(e) => updateField('operator', e.target.value)}
                placeholder="Operating agency or contractor"
              />
            </label>

            <label>
              Status *
              <select
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
                required
              >
                {FACILITY_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </label>

            <label>
              Record Date *
              <input
                type="date"
                value={form.commissioned_date}
                onChange={(e) => updateField('commissioned_date', e.target.value)}
                required
              />
            </label>

            <label className="span-2">
              Description
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Location notes, access, environmental conditions, etc."
              />
            </label>
          </div>

          <button type="submit" className="header-login-btn" disabled={submitting}>
            {submitting ? 'Saving…' : `Save ${config.title.replace(/s$/, '')} Record`}
          </button>
        </form>
      ) : (
        <p className="portal-form-desc">
          Staff login is required to enter facility records. Public users can view existing data below.
        </p>
      )}

      <section className="activity-records-section">
        <h4>{config.title} Records</h4>
        <PageLoader loading={records.loading} error={records.error}>
          <DataTable
            columns={columns}
            rows={records.data}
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
