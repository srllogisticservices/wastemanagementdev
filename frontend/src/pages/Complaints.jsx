import { useCallback, useMemo, useState } from 'react'
import { api } from '../api'
import { useApi, DataTable, PageLoader } from '../components/common'
import { useAuth } from '../context/AuthContext'
import ProvincialScopeBanner from '../components/ProvincialScopeBanner'

const SECTIONS = [
  { title: 'Public Complaints', fetch: () => api.getComplaints(), cols: [
    { key: 'reported_date', label: 'Date' }, { key: 'province_name', label: 'Province' },
    { key: 'complaint_type', label: 'Type' }, { key: 'status', label: 'Status' },
  ]},
  { title: 'Illegal Dumping', fetch: () => api.getIllegalDumping(), cols: [
    { key: 'site_name', label: 'Site' }, { key: 'province_name', label: 'Province' },
    { key: 'discovered_date', label: 'Discovered' }, { key: 'status', label: 'Status' },
  ]},
  { title: 'Enforcement Actions', fetch: () => api.getEnforcement(), cols: [
    { key: 'action_date', label: 'Date' }, { key: 'province_name', label: 'Province' },
    { key: 'action_type', label: 'Type' }, { key: 'violator', label: 'Violator' },
  ]},
  { title: 'Inspections', fetch: () => api.getInspections(), cols: [
    { key: 'inspection_date', label: 'Date' }, { key: 'province_name', label: 'Province' },
    { key: 'inspection_type', label: 'Type' }, { key: 'compliance_status', label: 'Compliance' },
  ]},
  { title: 'Compliance Monitoring', fetch: () => api.getCompliance(), cols: [
    { key: 'monitoring_date', label: 'Date' }, { key: 'province_name', label: 'Province' },
    { key: 'requirement', label: 'Requirement' }, { key: 'compliance_level', label: 'Level %' },
  ]},
  { title: 'Notices & Penalties', fetch: () => api.getNoticesPenalties(), cols: [
    { key: 'notice_number', label: 'Notice #' }, { key: 'province_name', label: 'Province' },
    { key: 'notice_type', label: 'Type' }, { key: 'status', label: 'Status' },
  ]},
]

export default function Complaints() {
  const { isStaff } = useAuth()

  return (
    <div>
      <div className="page-header portal-brand-header">
        <h2>Complaints & Enforcement</h2>
        <p>Public complaints, illegal dumping, enforcement, inspections, and compliance</p>
      </div>

      {!isStaff && (
        <div className="card">
          <PublicComplaintForm />
        </div>
      )}

      {isStaff && SECTIONS.map((section) => (
        <ComplaintSection key={section.title} section={section} />
      ))}
    </div>
  )
}

function ComplaintSection({ section }) {
  const fetcher = useCallback(() => section.fetch(), [section])
  const { data, loading, error } = useApi(fetcher)

  return (
    <div className="card">
      <h3>{section.title}</h3>
      <PageLoader loading={loading} error={error}>
        <DataTable columns={section.cols} rows={data} emptyMessage={`No ${section.title.toLowerCase()} records`} />
      </PageLoader>
    </div>
  )
}

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10)
}

function PublicComplaintForm() {
  const { user } = useAuth()
  const [form, setForm] = useState({
    province: '',
    ward: '',
    complaint_type: 'illegal_dumping',
    complainant_name: '',
    reported_date: todayIsoDate(),
    description: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  const fetchProvinces = useCallback(() => api.getProvinces(), [])
  const provinces = useApi(fetchProvinces)

  const fetchWards = useCallback(
    () => (form.province ? api.getWards(form.province) : Promise.resolve([])),
    [form.province],
  )
  const wards = useApi(fetchWards, { enabled: !!form.province })

  const wardOptions = useMemo(
    () => (wards.data || []),
    [wards.data],
  )

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setSubmitSuccess(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setSubmitError(null)
    setSubmitSuccess(false)
    try {
      const provinceObj = (provinces.data || []).find((p) => String(p.id) === String(form.province))
      const body = {
        province_code: provinceObj ? provinceObj.code : '',
        ward: form.ward || null,
        complainant_name: form.complainant_name,
        complaint_type: form.complaint_type,
        reported_date: form.reported_date,
        description: form.description,
      }
      await api.submitPublicComplaint(body)
      setForm({
        province: '',
        ward: '',
        complaint_type: 'illegal_dumping',
        complainant_name: '',
        reported_date: todayIsoDate(),
        description: '',
      })
      setSubmitSuccess(true)
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="complaints-public-form">
      <ProvincialScopeBanner />
      <h3>Submit a Public Complaint</h3>
      <p className="portal-form-desc">
        Use this form to report waste-related issues such as illegal dumping, odour, collection
        failures, or facility problems. Your complaint will be recorded for the selected province
        and reviewed by Environment Conservation Division (ECD) staff.
      </p>

      {submitError && <div className="login-error">{submitError}</div>}
      {submitSuccess && (
        <div className="activity-form-success">
          Thank you. Your complaint has been received and will be reviewed by ECD staff.
        </div>
      )}

      <form className="activity-form" onSubmit={handleSubmit}>
        <div className="activity-form-grid">
          <label>
            Province *
            <select
              value={form.province}
              onChange={(e) => updateField('province', e.target.value)}
              required
            >
              <option value="">Select province…</option>
              {(provinces.data || []).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </label>

          <label>
            Ward
            <select
              value={form.ward}
              onChange={(e) => updateField('ward', e.target.value)}
              disabled={!form.province || wardOptions.length === 0}
            >
              <option value="">Select ward…</option>
              {wardOptions.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </label>

          <label>
            Complaint Type *
            <select
              value={form.complaint_type}
              onChange={(e) => updateField('complaint_type', e.target.value)}
              required
            >
              <option value="illegal_dumping">Illegal Dumping</option>
              <option value="odour">Odour / Nuisance</option>
              <option value="collection_failure">Collection Failure</option>
              <option value="facility">Facility Issue</option>
              <option value="other">Other</option>
            </select>
          </label>

          <label>
            Date of Incident / Report *
            <input
              type="date"
              value={form.reported_date}
              onChange={(e) => updateField('reported_date', e.target.value)}
              required
            />
          </label>

          <label className="span-2">
            Your Name (optional)
            <input
              type="text"
              value={form.complainant_name}
              onChange={(e) => updateField('complainant_name', e.target.value)}
              placeholder="You may leave this blank to remain anonymous"
            />
          </label>

          <label className="span-2">
            Complaint Details *
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              required
              placeholder="Describe what happened, where, and when."
            />
          </label>
        </div>

        <button type="submit" className="header-login-btn" disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit Complaint'}
        </button>
      </form>

      {user?.is_staff && (
        <p className="portal-form-desc">
          You are logged in as staff. Public complaints submitted here are still created with
          status <strong>Received</strong> and can be managed through the staff Complaints &amp;
          Enforcement workflows.
        </p>
      )}
    </div>
  )
}
