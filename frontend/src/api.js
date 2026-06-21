const API_BASE = import.meta.env.VITE_API_URL || '/api'
const TOKEN_KEY = 'wmd_auth_token'

function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

async function fetchApiMultipart(endpoint, formData, method = 'POST') {
  const headers = {}
  const token = getToken()
  if (token) headers.Authorization = `Token ${token}`

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    body: formData,
    headers,
    credentials: 'omit',
  })
  if (!response.ok) {
    let detail = `API error: ${response.status}`
    try {
      const err = await response.json()
      detail = err.detail || JSON.stringify(err) || detail
    } catch {
      /* ignore */
    }
    throw new Error(detail)
  }
  return response.json()
}

async function fetchApi(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  }
  const token = getToken()
  if (token) headers.Authorization = `Token ${token}`

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: 'omit',
  })
  if (!response.ok) {
    let detail = `API error: ${response.status}`
    try {
      const text = await response.text()
      try {
        const err = JSON.parse(text)
        if (typeof err === 'object' && err !== null && !err.detail) {
          const parts = Object.entries(err).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
          if (parts.length) detail = parts.join('; ')
        } else {
          detail = err.detail || detail
        }
      } catch {
        if (text.includes('DisallowedHost')) {
          detail = 'Server host not allowed. Add your site URL or IP to DJANGO_ALLOWED_HOSTS in .env, then restart the API.'
        } else if (response.status === 500 && !text.trim()) {
          detail = 'Backend API is not responding. Start the Django server on port 5001 (run .\\scripts\\start-dev.ps1), then try again.'
        } else if (text.trim()) {
          detail = `API error: ${response.status}`
        }
      }
    } catch {
      /* ignore */
    }
    throw new Error(detail)
  }
  if (response.status === 204) return null
  const data = await response.json()
  return data.results !== undefined ? data.results : data
}

async function fetchApiRaw(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  }
  const token = getToken()
  if (token) headers.Authorization = `Token ${token}`

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    credentials: 'omit',
  })
  if (!response.ok) {
    let detail = `API error: ${response.status}`
    try {
      const text = await response.text()
      try {
        const err = JSON.parse(text)
        detail = err.detail || detail
      } catch {
        if (text.includes('DisallowedHost')) {
          detail = 'Server host not allowed. Add your site URL or IP to DJANGO_ALLOWED_HOSTS in .env, then restart the API.'
        }
      }
    } catch {
      /* ignore */
    }
    throw new Error(detail)
  }
  if (response.status === 204) return null
  return response.json()
}

export const authStorage = { getToken, setToken }

export const api = {
  login: (username, password) =>
    fetchApi('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () => fetchApi('/auth/logout/', { method: 'POST' }),
  getMe: () => fetchApi('/auth/me/'),
  getPublicContacts: () => fetchApi('/auth/public-contacts/'),
  getProvincialPortal: (provinceId) => {
    const suffix = provinceId ? `?province=${provinceId}` : ''
    return fetchApi(`/auth/provincial-portal/${suffix}`)
  },
  getDashboard: () => fetchApi('/reports/dashboard/'),
  getProvincialPerformance: (year, month) => {
    const params = new URLSearchParams()
    if (year) params.set('year', year)
    if (month) params.set('month', month)
    const suffix = params.toString() ? `?${params}` : ''
    return fetchApi(`/reports/provincial-performance/${suffix}`)
  },
  getProvincialPerformanceTrends: (months = 12) =>
    fetchApi(`/reports/provincial-performance/trends/?months=${months}`),
  getProvinces: () => fetchApi('/geography/provinces/'),
  getProvince: (id) => fetchApi(`/geography/provinces/${id}/`),
  getWards: (provinceId) => {
    const suffix = provinceId ? `?province=${provinceId}` : ''
    return fetchApi(`/geography/wards/${suffix}`)
  },
  getGisLocations: () => fetchApi('/geography/gis-locations/'),
  getGisLocationsByType: (locationType) =>
    fetchApi(`/geography/gis-locations/?location_type=${locationType}`),
  createGisLocation: (body) =>
    fetchApi('/geography/gis-locations/', { method: 'POST', body: JSON.stringify(body) }),
  getCollectionRoutes: () => fetchApi('/geography/collection-routes/'),
  createCollectionRoute: (body) =>
    fetchApi('/geography/collection-routes/', { method: 'POST', body: JSON.stringify(body) }),
  getOrdinances: () => fetchApi('/ordinances/ordinances/'),
  createOrdinance: (body) =>
    fetchApi('/ordinances/ordinances/', { method: 'POST', body: JSON.stringify(body) }),
  updateOrdinance: (id, body) =>
    fetchApi(`/ordinances/ordinances/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteOrdinance: (id) =>
    fetchApi(`/ordinances/ordinances/${id}/`, { method: 'DELETE' }),
  getStrategies: () => fetchApi('/ordinances/strategies/'),
  createStrategy: (body) =>
    fetchApi('/ordinances/strategies/', { method: 'POST', body: JSON.stringify(body) }),
  updateStrategy: (id, body) =>
    fetchApi(`/ordinances/strategies/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteStrategy: (id) =>
    fetchApi(`/ordinances/strategies/${id}/`, { method: 'DELETE' }),
  getActionPlans: () => fetchApi('/ordinances/action-plans/'),
  createActionPlan: (body) =>
    fetchApi('/ordinances/action-plans/', { method: 'POST', body: JSON.stringify(body) }),
  updateActionPlan: (id, body) =>
    fetchApi(`/ordinances/action-plans/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteActionPlan: (id) =>
    fetchApi(`/ordinances/action-plans/${id}/`, { method: 'DELETE' }),
  getWastePrograms: () => fetchApi('/programs/waste-programs/'),
  createWasteProgram: (body) =>
    fetchApi('/programs/waste-programs/', { method: 'POST', body: JSON.stringify(body) }),
  updateWasteProgram: (id, body) =>
    fetchApi(`/programs/waste-programs/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteWasteProgram: (id) =>
    fetchApi(`/programs/waste-programs/${id}/`, { method: 'DELETE' }),
  getAwarenessPrograms: () => fetchApi('/programs/awareness/'),
  createAwarenessProgram: (body) =>
    fetchApi('/programs/awareness/', { method: 'POST', body: JSON.stringify(body) }),
  updateAwarenessProgram: (id, body) =>
    fetchApi(`/programs/awareness/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteAwarenessProgram: (id) =>
    fetchApi(`/programs/awareness/${id}/`, { method: 'DELETE' }),
  getCollectionPrograms: () => fetchApi('/programs/collection/'),
  createCollectionProgram: (body) =>
    fetchApi('/programs/collection/', { method: 'POST', body: JSON.stringify(body) }),
  updateCollectionProgram: (id, body) =>
    fetchApi(`/programs/collection/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteCollectionProgram: (id) =>
    fetchApi(`/programs/collection/${id}/`, { method: 'DELETE' }),
  getRecyclingPrograms: () => fetchApi('/programs/recycling/'),
  createRecyclingProgram: (body) =>
    fetchApi('/programs/recycling/', { method: 'POST', body: JSON.stringify(body) }),
  updateRecyclingProgram: (id, body) =>
    fetchApi(`/programs/recycling/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteRecyclingProgram: (id) =>
    fetchApi(`/programs/recycling/${id}/`, { method: 'DELETE' }),
  getCategories: () => fetchApi('/waste-categories/categories/'),
  getCollections: () => fetchApi('/waste-activities/collections/'),
  getDisposals: () => fetchApi('/waste-activities/disposals/'),
  getRecyclingActivities: () => fetchApi('/waste-activities/recycling/'),
  getComposting: () => fetchApi('/waste-activities/composting/'),
  getCharacterization: () => fetchApi('/waste-activities/characterization/'),
  getCompositions: () => fetchApi('/waste-activities/composition/'),
  getAwarenessEducation: () => fetchApi('/waste-activities/awareness-education/'),
  getActivityMonitoring: () => fetchApi('/waste-activities/monitoring/'),
  getActivityEnforcement: () => fetchApi('/waste-activities/enforcement/'),
  createCollection: (body) =>
    fetchApi('/waste-activities/collections/', { method: 'POST', body: JSON.stringify(body) }),
  createDisposal: (body) =>
    fetchApi('/waste-activities/disposals/', { method: 'POST', body: JSON.stringify(body) }),
  createRecyclingActivity: (body) =>
    fetchApi('/waste-activities/recycling/', { method: 'POST', body: JSON.stringify(body) }),
  createComposting: (body) =>
    fetchApi('/waste-activities/composting/', { method: 'POST', body: JSON.stringify(body) }),
  createCharacterization: (body) =>
    fetchApi('/waste-activities/characterization/', { method: 'POST', body: JSON.stringify(body) }),
  createComposition: (body) =>
    fetchApi('/waste-activities/composition/', { method: 'POST', body: JSON.stringify(body) }),
  createAwarenessEducation: (body) =>
    fetchApi('/waste-activities/awareness-education/', { method: 'POST', body: JSON.stringify(body) }),
  createActivityMonitoring: (body) =>
    fetchApi('/waste-activities/monitoring/', { method: 'POST', body: JSON.stringify(body) }),
  createActivityEnforcement: (body) =>
    fetchApi('/waste-activities/enforcement/', { method: 'POST', body: JSON.stringify(body) }),
  getFacilities: () => fetchApi('/facilities/facilities/'),
  getFacilitiesByType: (facilityType) =>
    fetchApi(`/facilities/facilities/?facility_type=${facilityType}`),
  createFacility: (body) =>
    fetchApi('/facilities/facilities/', { method: 'POST', body: JSON.stringify(body) }),
  getProjects: () => fetchApi('/projects/projects/'),
  getProjectsByType: (projectType) =>
    fetchApi(`/projects/projects/?project_type=${projectType}`),
  getProjectComments: (id) => fetchApi(`/projects/projects/${id}/comments/`),
  addProjectComment: (id, body) =>
    fetchApi(`/projects/projects/${id}/comments/`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    }),
  getProjectStatusReference: (id) =>
    fetchApi(`/projects/projects/${id}/status-reference/`),
  createProject: (body) =>
    fetchApi('/projects/projects/', { method: 'POST', body: JSON.stringify(body) }),
  updateProject: (id, body) =>
    fetchApi(`/projects/projects/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteProject: (id) =>
    fetchApi(`/projects/projects/${id}/`, { method: 'DELETE' }),
  updateProjectStatus: (id, status) =>
    fetchApi(`/projects/projects/${id}/status/`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  getComplaints: () => fetchApi('/complaints/complaints/'),
  createComplaint: (body) =>
    fetchApi('/complaints/complaints/', { method: 'POST', body: JSON.stringify(body) }),
  updateComplaint: (id, body) =>
    fetchApi(`/complaints/complaints/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteComplaint: (id) =>
    fetchApi(`/complaints/complaints/${id}/`, { method: 'DELETE' }),
  getIllegalDumping: () => fetchApi('/complaints/illegal-dumping/'),
  createIllegalDumping: (body) =>
    fetchApi('/complaints/illegal-dumping/', { method: 'POST', body: JSON.stringify(body) }),
  updateIllegalDumping: (id, body) =>
    fetchApi(`/complaints/illegal-dumping/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteIllegalDumping: (id) =>
    fetchApi(`/complaints/illegal-dumping/${id}/`, { method: 'DELETE' }),
  getEnforcement: () => fetchApi('/complaints/enforcement/'),
  createEnforcement: (body) =>
    fetchApi('/complaints/enforcement/', { method: 'POST', body: JSON.stringify(body) }),
  updateEnforcement: (id, body) =>
    fetchApi(`/complaints/enforcement/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteEnforcement: (id) =>
    fetchApi(`/complaints/enforcement/${id}/`, { method: 'DELETE' }),
  getInspections: () => fetchApi('/complaints/inspections/'),
  createInspection: (body) =>
    fetchApi('/complaints/inspections/', { method: 'POST', body: JSON.stringify(body) }),
  updateInspection: (id, body) =>
    fetchApi(`/complaints/inspections/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteInspection: (id) =>
    fetchApi(`/complaints/inspections/${id}/`, { method: 'DELETE' }),
  getCompliance: () => fetchApi('/complaints/compliance/'),
  createComplianceMonitoring: (body) =>
    fetchApi('/complaints/compliance/', { method: 'POST', body: JSON.stringify(body) }),
  updateComplianceMonitoring: (id, body) =>
    fetchApi(`/complaints/compliance/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteComplianceMonitoring: (id) =>
    fetchApi(`/complaints/compliance/${id}/`, { method: 'DELETE' }),
  getNoticesPenalties: () => fetchApi('/complaints/notices-penalties/'),
  createNoticePenalty: (body) =>
    fetchApi('/complaints/notices-penalties/', { method: 'POST', body: JSON.stringify(body) }),
  updateNoticePenalty: (id, body) =>
    fetchApi(`/complaints/notices-penalties/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteNoticePenalty: (id) =>
    fetchApi(`/complaints/notices-penalties/${id}/`, { method: 'DELETE' }),
  getDischargeLicences: () => fetchApi('/compliance/discharge-licences/'),
  getPollutionAbatementNotices: () => fetchApi('/compliance/pollution-abatement-notices/'),
  getStopWorkNotices: () => fetchApi('/compliance/stop-work-notices/'),
  getRegulatoryApplications: () => fetchApi('/compliance/applications/'),
  getComplianceReports: () => fetchApi('/compliance/reports/'),
  getPlasticBanPermits: () => fetchApi('/compliance/plastic-ban-permits/'),
  getComplaintRegistry: () => fetchApi('/compliance/complaint-registry/'),
  getChemicalManagement: () => fetchApi('/compliance/chemical-management/'),
  getInternationalFrameworkReports: () => fetchApi('/compliance/international-framework-reports/'),
  getTransboundaryMovements: () => fetchApi('/compliance/transboundary-movements/'),
  getIllegalWasteTrade: () => fetchApi('/compliance/illegal-waste-trade/'),
  getWasteSurveys: () => fetchApi('/compliance/waste-surveys/'),
  getChemicalInventory: () => fetchApi('/compliance/chemical-inventory/'),
  getPlasticInventory: () => fetchApi('/compliance/plastic-inventory/'),
  createComplianceRecord: (path, formData) =>
    fetchApiMultipart(`/compliance/${path}/`, formData),
  updateComplianceRecord: (path, id, formData) =>
    fetchApiMultipart(`/compliance/${path}/${id}/`, formData, 'PATCH'),
  submitPublicComplaint: (body) =>
    fetchApi('/complaints/public-submit/', { method: 'POST', body: JSON.stringify(body) }),
  getDocuments: () => fetchApi('/resources/documents/'),
  createDocument: (formData) => fetchApiMultipart('/resources/documents/', formData),
  getProvincialReports: () => fetchApi('/reports/provincial/'),
  getNationalReports: () => fetchApi('/reports/national/'),
  getMonitoringReports: () => fetchApi('/reports/monitoring/'),
  getAnalytics: () => fetchApi('/reports/analytics/'),
  getAuditLogs: () => fetchApi('/audit/logs/'),
  getStaff: () => fetchApi('/administration/staff/'),
  createStaff: (body) =>
    fetchApi('/administration/staff/', { method: 'POST', body: JSON.stringify(body) }),
  updateStaff: (id, body) =>
    fetchApi(`/administration/staff/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }),
  getPortalRoles: () => fetchApi('/administration/portal-roles/'),
  getPermissions: () => fetchApi('/administration/permissions/'),
  getSettings: () => fetchApi('/administration/settings/'),
  getImportExport: () => fetchApi('/administration/import-export/'),
  getImportExportTemplates: () => fetchApi('/administration/import-export/templates/'),
  uploadImportExport: (formData) => fetchApiMultipart('/administration/import-export/upload/', formData),
  requestImportExport: (body) =>
    fetchApi('/administration/import-export/request-export/', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  approveImportExport: (id) =>
    fetchApi(`/administration/import-export/${id}/approve/`, { method: 'POST' }),
  rejectImportExport: (id, rejection_reason = '') =>
    fetchApi(`/administration/import-export/${id}/reject/`, {
      method: 'POST',
      body: JSON.stringify({ rejection_reason }),
    }),
  downloadImportExportFile: async (id, filename = 'export.csv') => {
    const token = getToken()
    const headers = {}
    if (token) headers.Authorization = `Token ${token}`
    const response = await fetch(`${API_BASE}/administration/import-export/${id}/download/`, {
      headers,
      credentials: 'omit',
    })
    if (!response.ok) throw new Error('Download failed')
    const blob = await response.blob()
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = filename
    link.click()
    URL.revokeObjectURL(link.href)
  },
  getBackups: () => fetchApi('/administration/backups/'),
  searchFilters: () => fetchApi('/search/filters/'),
  globalSearch: (params = {}) => {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        qs.set(key, value)
      }
    })
    const suffix = qs.toString() ? `?${qs}` : ''
    return fetchApiRaw(`/search/${suffix}`)
  },
}
