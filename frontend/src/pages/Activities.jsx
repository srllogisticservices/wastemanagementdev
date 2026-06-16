import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import ProvincialScopeBanner from '../components/ProvincialScopeBanner'
import { useApi, DataTable, PageLoader } from '../components/common'

const DISPOSAL_METHODS = [
  { value: 'landfill', label: 'Landfill' },
  { value: 'incineration', label: 'Incineration' },
  { value: 'composting', label: 'Composting' },
  { value: 'treatment', label: 'Treatment' },
  { value: 'other', label: 'Other' },
]

const MONITORING_TYPES = [
  { value: 'air_quality', label: 'Air Quality' },
  { value: 'water_quality', label: 'Water Quality' },
  { value: 'site_condition', label: 'Site Condition' },
  { value: 'operational', label: 'Operational' },
]

const COMPLIANCE_STATUSES = [
  { value: 'compliant', label: 'Compliant' },
  { value: 'non_compliant', label: 'Non-Compliant' },
  { value: 'pending', label: 'Pending' },
]

const ACTIVITY_CONFIG = [
  {
    key: 'collection',
    title: 'Collection',
    fetch: () => api.getCollections(),
    create: (body) => api.createCollection(body),
    columns: [
      { key: 'collection_date', label: 'Date' },
      { key: 'category_name', label: 'Category' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'quantity_tons', label: 'Tons' },
      { key: 'location_description', label: 'Location' },
    ],
  },
  {
    key: 'disposal',
    title: 'Disposal',
    fetch: () => api.getDisposals(),
    create: (body) => api.createDisposal(body),
    columns: [
      { key: 'disposal_date', label: 'Date' },
      { key: 'category_name', label: 'Category' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'disposal_method', label: 'Method' },
      { key: 'quantity_tons', label: 'Tons' },
    ],
  },
  {
    key: 'recycling',
    title: 'Recycling',
    fetch: () => api.getRecyclingActivities(),
    create: (body) => api.createRecyclingActivity(body),
    columns: [
      { key: 'activity_date', label: 'Date' },
      { key: 'category_name', label: 'Category' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'quantity_tons', label: 'Tons' },
      { key: 'material_recovered', label: 'Material' },
    ],
  },
  {
    key: 'composting',
    title: 'Composting',
    fetch: () => api.getComposting(),
    create: (body) => api.createComposting(body),
    columns: [
      { key: 'activity_date', label: 'Date' },
      { key: 'category_name', label: 'Category' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'quantity_tons', label: 'Tons' },
      { key: 'compost_type', label: 'Compost Type' },
    ],
  },
  {
    key: 'characterization',
    title: 'Waste Characterization',
    fetch: () => api.getCharacterization(),
    create: (body) => api.createCharacterization(body),
    columns: [
      { key: 'study_date', label: 'Date' },
      { key: 'category_name', label: 'Category' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'study_location', label: 'Location' },
      { key: 'findings', label: 'Findings' },
    ],
  },
  {
    key: 'composition',
    title: 'Composition Analysis',
    fetch: () => api.getCompositions(),
    create: (body) => api.createComposition(body),
    columns: [
      { key: 'analysis_date', label: 'Date' },
      { key: 'category_name', label: 'Category' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'organic_percent', label: 'Organic %' },
      { key: 'plastic_percent', label: 'Plastic %' },
      { key: 'paper_percent', label: 'Paper %' },
    ],
  },
  {
    key: 'awareness',
    title: 'Awareness & Education',
    fetch: () => api.getAwarenessEducation(),
    create: (body) => api.createAwarenessEducation(body),
    columns: [
      { key: 'event_date', label: 'Date' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'topic', label: 'Topic' },
      { key: 'participants_count', label: 'Participants' },
      { key: 'venue', label: 'Venue' },
    ],
  },
  {
    key: 'monitoring',
    title: 'Monitoring',
    fetch: () => api.getActivityMonitoring(),
    create: (body) => api.createActivityMonitoring(body),
    columns: [
      { key: 'monitoring_date', label: 'Date' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'monitoring_type', label: 'Type' },
      { key: 'parameter', label: 'Parameter' },
      { key: 'compliance_status', label: 'Status' },
    ],
  },
  {
    key: 'enforcement',
    title: 'Enforcement',
    fetch: () => api.getActivityEnforcement(),
    create: (body) => api.createActivityEnforcement(body),
    columns: [
      { key: 'activity_date', label: 'Date' },
      { key: 'province_name', label: 'Province', provincialHide: true },
      { key: 'activity_type', label: 'Type' },
      { key: 'description', label: 'Description' },
      { key: 'outcome', label: 'Outcome' },
    ],
  },
]

const EMPTY_FORMS = {
  collection: {
    collection_date: '', category: '', quantity_tons: '', location_description: '', notes: '',
  },
  disposal: {
    disposal_date: '', category: '', quantity_tons: '', disposal_method: 'landfill', notes: '',
  },
  recycling: {
    activity_date: '', category: '', quantity_tons: '', material_recovered: '', notes: '',
  },
  composting: {
    activity_date: '', category: '', quantity_tons: '', compost_type: '', notes: '',
  },
  characterization: {
    study_date: '', category: '', study_location: '', findings: '', notes: '',
  },
  composition: {
    analysis_date: '', category: '', organic_percent: '', plastic_percent: '',
    paper_percent: '', metal_percent: '', glass_percent: '', other_percent: '',
    sample_size_kg: '', notes: '',
  },
  awareness: {
    event_date: '', topic: '', participants_count: '', venue: '', facilitator: '', notes: '',
  },
  monitoring: {
    monitoring_date: '', monitoring_type: 'operational', parameter: '',
    measured_value: '', compliance_status: 'pending', notes: '',
  },
  enforcement: {
    activity_date: '', activity_type: '', description: '', outcome: '',
  },
}

export default function Activities() {
  const { isProvincialPortalOnly, provinceName, isStaff } = useAuth()
  const [activeKey, setActiveKey] = useState(ACTIVITY_CONFIG[0].key)
  const [refreshKey, setRefreshKey] = useState(0)

  const activeConfig = ACTIVITY_CONFIG.find((c) => c.key === activeKey) || ACTIVITY_CONFIG[0]

  return (
    <div className="activities-page">
      <ProvincialScopeBanner />
      <div className="page-header portal-brand-header">
        <h2>Waste Management Activities</h2>
        <p>
          {isProvincialPortalOnly
            ? `${provinceName} — record and view provincial waste management activities`
            : 'Record collection, disposal, recycling, and other waste activities across provinces'}
        </p>
      </div>

      <nav className="activity-type-tabs" aria-label="Activity types">
        {ACTIVITY_CONFIG.map((cfg) => (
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

      <ActivityPanel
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

function ActivityPanel({ config, hideProvinceCol, provinceName, isStaff, onSaved }) {
  const { isProvincialPortalOnly, provinceId } = useAuth()
  const [form, setForm] = useState({ ...EMPTY_FORMS[config.key] })
  const [province, setProvince] = useState(isProvincialPortalOnly ? String(provinceId || '') : '')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  const fetchCategories = useCallback(() => api.getCategories(), [])
  const fetchProvinces = useCallback(() => api.getProvinces(), [])
  const categories = useApi(fetchCategories)
  const provinces = useApi(fetchProvinces)

  const fetchRecords = useCallback(() => config.fetch(), [config])
  const records = useApi(fetchRecords)

  useEffect(() => {
    setForm({ ...EMPTY_FORMS[config.key] })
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

  const buildPayload = () => {
    const payload = { ...form }
    const assignedProvince = (isProvincialPortalOnly && provinceId) ? provinceId : province
    if (assignedProvince) {
      payload.province = Number(assignedProvince)
    }
    if (payload.category) payload.category = Number(payload.category)
    if (payload.participants_count !== '') {
      payload.participants_count = Number(payload.participants_count)
    }
    ;['quantity_tons', 'organic_percent', 'plastic_percent', 'paper_percent',
      'metal_percent', 'glass_percent', 'other_percent', 'sample_size_kg'].forEach((field) => {
      if (payload[field] !== '' && payload[field] != null) {
        payload[field] = Number(payload[field])
      }
    })
    return payload
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!isStaff) return
    setSubmitting(true)
    setSubmitError(null)
    setSubmitSuccess(false)
    try {
      await config.create(buildPayload())
      setForm({ ...EMPTY_FORMS[config.key] })
      setSubmitSuccess(true)
      onSaved()
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const showProvince = !isProvincialPortalOnly && isStaff
  const showCategory = [
    'collection', 'disposal', 'recycling', 'composting', 'characterization', 'composition',
  ].includes(config.key)

  return (
    <div className="card activity-panel">
      <h3>{config.title}</h3>

      {isStaff ? (
        <form className="activity-form" onSubmit={handleSubmit}>
          <p className="portal-form-desc">
            Enter {config.title.toLowerCase()} details below. Records are saved to the national database
            {isProvincialPortalOnly ? ` for ${provinceName}` : ''}.
          </p>

          {isProvincialPortalOnly && provinceName && (
            <p className="portal-manage-note">
              <strong>Province:</strong> {provinceName} — assigned automatically from your staff account
            </p>
          )}

          {submitError && <div className="login-error">{submitError}</div>}
          {submitSuccess && (
            <div className="activity-form-success">Record saved successfully.</div>
          )}

          <div className="activity-form-grid">
            {showProvince && (
              <label>
                Province *
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  required
                >
                  <option value="">Select province…</option>
                  {(provinces.data || []).map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </label>
            )}

            {showCategory && (
              <label>
                Waste Category *
                <select
                  value={form.category}
                  onChange={(e) => updateField('category', e.target.value)}
                  required
                >
                  <option value="">Select category…</option>
                  {(categories.data || []).map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>
            )}

            {config.key === 'collection' && (
              <>
                <FormField label="Collection Date *" type="date" name="collection_date" form={form} onChange={updateField} required />
                <FormField label="Quantity (tons) *" type="number" name="quantity_tons" form={form} onChange={updateField} step="0.001" required />
                <FormField label="Location" name="location_description" form={form} onChange={updateField} className="span-2" />
              </>
            )}

            {config.key === 'disposal' && (
              <>
                <FormField label="Disposal Date *" type="date" name="disposal_date" form={form} onChange={updateField} required />
                <FormField label="Quantity (tons) *" type="number" name="quantity_tons" form={form} onChange={updateField} step="0.001" required />
                <label>
                  Disposal Method *
                  <select
                    value={form.disposal_method}
                    onChange={(e) => updateField('disposal_method', e.target.value)}
                    required
                  >
                    {DISPOSAL_METHODS.map((m) => (
                      <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                  </select>
                </label>
              </>
            )}

            {config.key === 'recycling' && (
              <>
                <FormField label="Activity Date *" type="date" name="activity_date" form={form} onChange={updateField} required />
                <FormField label="Quantity (tons) *" type="number" name="quantity_tons" form={form} onChange={updateField} step="0.001" required />
                <FormField label="Material Recovered" name="material_recovered" form={form} onChange={updateField} />
              </>
            )}

            {config.key === 'composting' && (
              <>
                <FormField label="Activity Date *" type="date" name="activity_date" form={form} onChange={updateField} required />
                <FormField label="Quantity (tons) *" type="number" name="quantity_tons" form={form} onChange={updateField} step="0.001" required />
                <FormField label="Compost Type" name="compost_type" form={form} onChange={updateField} />
              </>
            )}

            {config.key === 'characterization' && (
              <>
                <FormField label="Study Date *" type="date" name="study_date" form={form} onChange={updateField} required />
                <FormField label="Study Location" name="study_location" form={form} onChange={updateField} />
                <label className="span-2">
                  Findings *
                  <textarea
                    rows={3}
                    value={form.findings}
                    onChange={(e) => updateField('findings', e.target.value)}
                    required
                  />
                </label>
              </>
            )}

            {config.key === 'composition' && (
              <>
                <FormField label="Analysis Date *" type="date" name="analysis_date" form={form} onChange={updateField} required />
                <FormField label="Organic %" type="number" name="organic_percent" form={form} onChange={updateField} step="0.01" />
                <FormField label="Plastic %" type="number" name="plastic_percent" form={form} onChange={updateField} step="0.01" />
                <FormField label="Paper %" type="number" name="paper_percent" form={form} onChange={updateField} step="0.01" />
                <FormField label="Metal %" type="number" name="metal_percent" form={form} onChange={updateField} step="0.01" />
                <FormField label="Glass %" type="number" name="glass_percent" form={form} onChange={updateField} step="0.01" />
                <FormField label="Other %" type="number" name="other_percent" form={form} onChange={updateField} step="0.01" />
                <FormField label="Sample Size (kg)" type="number" name="sample_size_kg" form={form} onChange={updateField} step="0.01" />
              </>
            )}

            {config.key === 'awareness' && (
              <>
                <FormField label="Event Date *" type="date" name="event_date" form={form} onChange={updateField} required />
                <FormField label="Topic *" name="topic" form={form} onChange={updateField} required />
                <FormField label="Participants" type="number" name="participants_count" form={form} onChange={updateField} min="0" />
                <FormField label="Venue" name="venue" form={form} onChange={updateField} />
                <FormField label="Facilitator" name="facilitator" form={form} onChange={updateField} />
              </>
            )}

            {config.key === 'monitoring' && (
              <>
                <FormField label="Monitoring Date *" type="date" name="monitoring_date" form={form} onChange={updateField} required />
                <label>
                  Monitoring Type *
                  <select
                    value={form.monitoring_type}
                    onChange={(e) => updateField('monitoring_type', e.target.value)}
                    required
                  >
                    {MONITORING_TYPES.map((m) => (
                      <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                  </select>
                </label>
                <FormField label="Parameter *" name="parameter" form={form} onChange={updateField} required />
                <FormField label="Measured Value *" name="measured_value" form={form} onChange={updateField} required />
                <label>
                  Compliance Status *
                  <select
                    value={form.compliance_status}
                    onChange={(e) => updateField('compliance_status', e.target.value)}
                    required
                  >
                    {COMPLIANCE_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </label>
              </>
            )}

            {config.key === 'enforcement' && (
              <>
                <FormField label="Activity Date *" type="date" name="activity_date" form={form} onChange={updateField} required />
                <FormField label="Activity Type *" name="activity_type" form={form} onChange={updateField} required />
                <label className="span-2">
                  Description *
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    required
                  />
                </label>
                <label className="span-2">
                  Outcome
                  <textarea
                    rows={2}
                    value={form.outcome}
                    onChange={(e) => updateField('outcome', e.target.value)}
                  />
                </label>
              </>
            )}

            {config.key !== 'enforcement' && (
              <label className="span-2">
                Notes
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                />
              </label>
            )}
          </div>

          <button type="submit" className="header-login-btn" disabled={submitting}>
            {submitting ? 'Saving…' : `Save ${config.title} Record`}
          </button>
        </form>
      ) : (
        <p className="portal-form-desc">
          Staff login is required to enter activity records. Public users can view existing data below.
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
                ? `No ${config.title.toLowerCase()} records for ${provinceName}`
                : `No ${config.title.toLowerCase()} records`
            }
          />
        </PageLoader>
      </section>
    </div>
  )
}

function FormField({
  label, name, form, onChange, type = 'text', required, step, min, className = '',
}) {
  return (
    <label className={className}>
      {label}
      <input
        type={type}
        value={form[name] ?? ''}
        onChange={(e) => onChange(name, e.target.value)}
        required={required}
        step={step}
        min={min}
      />
    </label>
  )
}
