const API_BASE = import.meta.env.VITE_API_URL || '/api'
const TOKEN_KEY = 'wmd_auth_token'

function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

async function fetchApiMultipart(endpoint, formData) {
  const headers = {}
  const token = getToken()
  if (token) headers.Authorization = `Token ${token}`

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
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
      const err = await response.json()
      if (typeof err === 'object' && err !== null && !err.detail) {
        const parts = Object.entries(err).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
        if (parts.length) detail = parts.join('; ')
      } else {
        detail = err.detail || detail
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

export const authStorage = { getToken, setToken }

export const api = {
  login: (username, password) =>
    fetchApi('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () => fetchApi('/auth/logout/', { method: 'POST' }),
  getMe: () => fetchApi('/auth/me/'),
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
  getStrategies: () => fetchApi('/ordinances/strategies/'),
  getActionPlans: () => fetchApi('/ordinances/action-plans/'),
  getWastePrograms: () => fetchApi('/programs/waste-programs/'),
  getAwarenessPrograms: () => fetchApi('/programs/awareness/'),
  getCollectionPrograms: () => fetchApi('/programs/collection/'),
  getRecyclingPrograms: () => fetchApi('/programs/recycling/'),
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
  updateProjectStatus: (id, status) =>
    fetchApi(`/projects/projects/${id}/status/`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  getComplaints: () => fetchApi('/complaints/complaints/'),
  getIllegalDumping: () => fetchApi('/complaints/illegal-dumping/'),
  getEnforcement: () => fetchApi('/complaints/enforcement/'),
  getInspections: () => fetchApi('/complaints/inspections/'),
  getCompliance: () => fetchApi('/complaints/compliance/'),
  getNoticesPenalties: () => fetchApi('/complaints/notices-penalties/'),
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
}
