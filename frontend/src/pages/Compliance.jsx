import { useState } from 'react'
import { COMPLIANCE_GROUPS } from '../complianceFormConfig'
import ComplianceFormPanel from '../components/ComplianceFormPanel'
import ProvincialScopeBanner from '../components/ProvincialScopeBanner'
import { useAuth } from '../context/AuthContext'

export default function Compliance() {
  const { isStaff, hasPermission } = useAuth()
  const [activeGroup, setActiveGroup] = useState(COMPLIANCE_GROUPS[0].id)
  const group = COMPLIANCE_GROUPS.find((g) => g.id === activeGroup) || COMPLIANCE_GROUPS[0]
  const canManage = hasPermission('compliance.manage') || hasPermission('administration.manage')

  return (
    <div className="compliance-page">
      <div className="page-header portal-brand-header">
        <h2>Compliance &amp; Regulatory</h2>
        <p>
          ECD staff can enter and update licences, notices, applications, reports,
          international framework records, surveys, and inventories. Attach document
          scans or links where available.
        </p>
      </div>

      {isStaff && <ProvincialScopeBanner />}

      {!isStaff && (
        <p className="portal-readonly-note compliance-readonly-note">
          Staff login required to enter compliance records.
        </p>
      )}

      {canManage && (
        <p className="portal-manage-note">
          You can create and edit records in each form below. Uploaded scans are stored in the database.
        </p>
      )}

      <div className="compliance-tabs" role="tablist" aria-label="Compliance record groups">
        {COMPLIANCE_GROUPS.map((g) => (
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
        <h3 className="compliance-group-heading">{group.label} Forms</h3>
        {group.sections.map((section) => (
          <ComplianceFormPanel
            key={section.key}
            section={section}
            canManage={canManage && isStaff}
          />
        ))}
      </div>
    </div>
  )
}
