import { api } from './api'

export const COMPLAINTS_GROUPS = [
  {
    id: 'public',
    label: 'Public Complaints',
    description: 'Public submissions and complaints received for ECD review',
    sections: [
      {
        key: 'public-complaints',
        title: 'Public Complaints — ECD Review Queue',
        apiPath: 'complaints',
        fetch: () => api.getComplaints(),
        create: (body) => api.createComplaint(body),
        update: (id, body) => api.updateComplaint(id, body),
        remove: (id) => api.deleteComplaint(id),
        provinceMode: 'required',
        cols: [
          { key: 'reported_date', label: 'Date' },
          { key: 'province_name', label: 'Province' },
          { key: 'complaint_type_display', label: 'Type' },
          { key: 'description', label: 'Details' },
          { key: 'status', label: 'Status' },
        ],
        fields: [
          { name: 'complaint_type', label: 'Complaint Type', type: 'select', required: true, options: [
            { value: 'illegal_dumping', label: 'Illegal Dumping' },
            { value: 'odour', label: 'Odour / Nuisance' },
            { value: 'collection_failure', label: 'Collection Failure' },
            { value: 'facility', label: 'Facility Issue' },
            { value: 'other', label: 'Other' },
          ] },
          { name: 'reported_date', label: 'Reported Date', type: 'date', required: true },
          { name: 'complainant_name', label: 'Complainant Name', type: 'text' },
          { name: 'status', label: 'ECD Review Status', type: 'select', options: [
            { value: 'received', label: 'Received' },
            { value: 'investigating', label: 'Investigating' },
            { value: 'resolved', label: 'Resolved' },
            { value: 'closed', label: 'Closed' },
          ] },
          { name: 'description', label: 'Complaint Details', type: 'textarea', required: true, span: 2 },
          { name: 'resolution_notes', label: 'ECD Resolution Notes', type: 'textarea', span: 2 },
        ],
      },
    ],
  },
  {
    id: 'dumping',
    label: 'Illegal Dumping',
    description: 'Illegal dumping sites reported and tracked by ECD',
    sections: [
      {
        key: 'illegal-dumping',
        title: 'Illegal Dumping Sites',
        apiPath: 'illegal-dumping',
        fetch: () => api.getIllegalDumping(),
        create: (body) => api.createIllegalDumping(body),
        update: (id, body) => api.updateIllegalDumping(id, body),
        remove: (id) => api.deleteIllegalDumping(id),
        provinceMode: 'required',
        cols: [
          { key: 'site_name', label: 'Site' },
          { key: 'province_name', label: 'Province' },
          { key: 'discovered_date', label: 'Discovered' },
          { key: 'waste_types', label: 'Waste Types' },
          { key: 'status', label: 'Status' },
        ],
        fields: [
          { name: 'site_name', label: 'Site Name', type: 'text', required: true, span: 2 },
          { name: 'discovered_date', label: 'Discovered Date', type: 'date', required: true },
          { name: 'waste_types', label: 'Waste Types', type: 'text' },
          { name: 'estimated_volume', label: 'Estimated Volume', type: 'text' },
          { name: 'status', label: 'Status', type: 'select', options: [
            { value: 'active', label: 'Active' },
            { value: 'remediated', label: 'Remediated' },
            { value: 'monitoring', label: 'Under Monitoring' },
          ] },
          { name: 'notes', label: 'Notes', type: 'textarea', span: 2 },
        ],
      },
    ],
  },
  {
    id: 'enforcement',
    label: 'Enforcement',
    description: 'Enforcement actions taken following complaints and inspections',
    sections: [
      {
        key: 'enforcement',
        title: 'Enforcement Actions',
        apiPath: 'enforcement',
        fetch: () => api.getEnforcement(),
        create: (body) => api.createEnforcement(body),
        update: (id, body) => api.updateEnforcement(id, body),
        remove: (id) => api.deleteEnforcement(id),
        provinceMode: 'required',
        cols: [
          { key: 'action_date', label: 'Date' },
          { key: 'province_name', label: 'Province' },
          { key: 'action_type_display', label: 'Type' },
          { key: 'violator', label: 'Violator' },
          { key: 'description', label: 'Action' },
        ],
        fields: [
          { name: 'action_type', label: 'Action Type', type: 'select', required: true, options: [
            { value: 'warning', label: 'Warning' },
            { value: 'notice', label: 'Notice' },
            { value: 'fine', label: 'Fine' },
            { value: 'prosecution', label: 'Prosecution' },
            { value: 'cleanup_order', label: 'Cleanup Order' },
          ] },
          { name: 'action_date', label: 'Action Date', type: 'date', required: true },
          { name: 'violator', label: 'Violator', type: 'text' },
          { name: 'description', label: 'Description', type: 'textarea', required: true, span: 2 },
          { name: 'outcome', label: 'Outcome', type: 'textarea', span: 2 },
        ],
      },
      {
        key: 'notices',
        title: 'Notices & Penalties',
        apiPath: 'notices-penalties',
        fetch: () => api.getNoticesPenalties(),
        create: (body) => api.createNoticePenalty(body),
        update: (id, body) => api.updateNoticePenalty(id, body),
        remove: (id) => api.deleteNoticePenalty(id),
        provinceMode: 'required',
        cols: [
          { key: 'notice_number', label: 'Notice #' },
          { key: 'province_name', label: 'Province' },
          { key: 'notice_type_display', label: 'Type' },
          { key: 'recipient', label: 'Recipient' },
          { key: 'status', label: 'Status' },
        ],
        fields: [
          { name: 'notice_number', label: 'Notice Number', type: 'text', required: true },
          { name: 'notice_type', label: 'Notice Type', type: 'select', options: [
            { value: 'notice', label: 'Notice' },
            { value: 'penalty', label: 'Penalty' },
            { value: 'final_warning', label: 'Final Warning' },
          ] },
          { name: 'issued_date', label: 'Issued Date', type: 'date', required: true },
          { name: 'recipient', label: 'Recipient', type: 'text', required: true },
          { name: 'amount', label: 'Amount (SBD)', type: 'number', step: '0.01' },
          { name: 'status', label: 'Status', type: 'select', options: [
            { value: 'issued', label: 'Issued' },
            { value: 'paid', label: 'Paid' },
            { value: 'appealed', label: 'Appealed' },
            { value: 'waived', label: 'Waived' },
          ] },
          { name: 'description', label: 'Description', type: 'textarea', required: true, span: 2 },
        ],
      },
    ],
  },
  {
    id: 'inspections',
    label: 'Inspections',
    description: 'Facility and site inspections for ECD review',
    sections: [
      {
        key: 'inspections',
        title: 'Inspection Records',
        apiPath: 'inspections',
        fetch: () => api.getInspections(),
        create: (body) => api.createInspection(body),
        update: (id, body) => api.updateInspection(id, body),
        remove: (id) => api.deleteInspection(id),
        provinceMode: 'required',
        cols: [
          { key: 'inspection_date', label: 'Date' },
          { key: 'province_name', label: 'Province' },
          { key: 'inspection_type_display', label: 'Type' },
          { key: 'inspector', label: 'Inspector' },
          { key: 'compliance_status', label: 'Compliance' },
        ],
        fields: [
          { name: 'inspection_type', label: 'Inspection Type', type: 'select', required: true, options: [
            { value: 'facility', label: 'Facility Inspection' },
            { value: 'illegal_dumping', label: 'Illegal Dumping Inspection' },
            { value: 'compliance', label: 'Compliance Inspection' },
            { value: 'routine', label: 'Routine Inspection' },
          ] },
          { name: 'inspection_date', label: 'Inspection Date', type: 'date', required: true },
          { name: 'inspector', label: 'Inspector', type: 'text', required: true },
          { name: 'compliance_status', label: 'Compliance Status', type: 'select', options: [
            { value: 'compliant', label: 'Compliant' },
            { value: 'non_compliant', label: 'Non-Compliant' },
            { value: 'partial', label: 'Partially Compliant' },
          ] },
          { name: 'findings', label: 'Findings', type: 'textarea', required: true, span: 2 },
        ],
      },
    ],
  },
  {
    id: 'compliance',
    label: 'Compliance',
    description: 'Compliance monitoring submissions for ECD review',
    sections: [
      {
        key: 'compliance-monitoring',
        title: 'Compliance Monitoring',
        apiPath: 'compliance',
        fetch: () => api.getCompliance(),
        create: (body) => api.createComplianceMonitoring(body),
        update: (id, body) => api.updateComplianceMonitoring(id, body),
        remove: (id) => api.deleteComplianceMonitoring(id),
        provinceMode: 'required',
        cols: [
          { key: 'monitoring_date', label: 'Date' },
          { key: 'province_name', label: 'Province' },
          { key: 'requirement', label: 'Requirement' },
          { key: 'compliance_level', label: 'Level %' },
          { key: 'notes', label: 'Notes' },
        ],
        fields: [
          { name: 'monitoring_date', label: 'Monitoring Date', type: 'date', required: true },
          { name: 'requirement', label: 'Requirement', type: 'text', required: true, span: 2 },
          { name: 'compliance_level', label: 'Compliance Level (%)', type: 'number', step: '0.01', min: 0, max: 100 },
          { name: 'notes', label: 'ECD Review Notes', type: 'textarea', span: 2 },
        ],
      },
    ],
  },
]

export function emptyComplaintsForm(fields) {
  const form = {}
  fields.forEach((field) => {
    if (field.type === 'select' && field.options?.length) {
      form[field.name] = field.options[0].value
    } else {
      form[field.name] = ''
    }
  })
  return form
}
