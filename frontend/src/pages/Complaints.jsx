import { useCallback, useMemo, useState } from 'react'
import { api } from '../api'
import { COMPLAINTS_GROUPS } from '../complaintsFormConfig'
import ComplaintsFormPanel from '../components/ComplaintsFormPanel'
import { useApi } from '../components/common'
import { useAuth } from '../context/AuthContext'
import ProvincialScopeBanner from '../components/ProvincialScopeBanner'

export default function Complaints() {
  const { isStaff, hasPermission } = useAuth()
  const [activeGroup, setActiveGroup] = useState(COMPLAINTS_GROUPS[0].id)
  const group = COMPLAINTS_GROUPS.find((g) => g.id === activeGroup) || COMPLAINTS_GROUPS[0]
  const canManage = hasPermission('complaints.manage') || hasPermission('administration.manage')

  return (
    <div className="compliance-page complaints-page">
      <div className="page-header portal-brand-header">
        <h2>Complaints & Enforcement</h2>
        <p>
          All public complaints, illegal dumping, enforcement, inspections, and compliance
          submissions for ECD review are listed here by category. ECD staff can review,
          update status, and record outcomes.
        </p>
      </div>

      {!isStaff && (
        <div className="card">
          <PublicComplaintForm />
        </div>
      )}

      {isStaff && <ProvincialScopeBanner />}

      {isStaff && canManage && (
        <p className="portal-manage-note">
          You can add, review, and update records in each category below. Public complaints
          submitted through the portal appear in the Public Complaints queue.
        </p>
      )}

      {isStaff && !canManage && (
        <p className="portal-readonly-note compliance-readonly-note">
          You can view ECD review records below. Contact an administrator for edit access.
        </p>
      )}

      {isStaff && (
        <>
          <div className="compliance-tabs" role="tablist" aria-label="Complaints and enforcement categories">
            {COMPLAINTS_GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={activeGroup === g.id}
                className={`compliance-tab${activeGroup === g.id ? ' active' : ''}`}
                onClick={() => setActiveGroup(g.id)}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="compliance-group-panel" role="tabpanel">
            <h3 className="compliance-group-heading">{group.label}</h3>
            <p className="portal-form-desc">{group.description}</p>
            {group.sections.map((section) => (
              <ComplaintsFormPanel
                key={section.key}
                section={section}
                canManage={canManage && isStaff}
              />
            ))}
          </div>
        </>
      )}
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
        and reviewed by Environment and Conservation Division (ECD) staff.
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
