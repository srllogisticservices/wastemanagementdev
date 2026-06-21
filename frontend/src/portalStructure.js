export const SOLOMON_PROVINCES = [
  'Malaita', 'Guadalcanal', 'Western', 'Choiseul', 'Isabel',
  'Makira-Ulawa', 'Temotu', 'Rennell & Bellona', 'Central',
  'Honiara City Council',
]

export const PROVINCIAL_PORTAL_PROGRAM_MODULES = [
  { key: 'ordinances', label: 'Provincial Ordinances', dataKey: 'ordinances', group: 'programs_planning', cols: [
    { key: 'title', label: 'Title' },
    { key: 'status', label: 'Status' },
  ]},
  { key: 'strategies', label: 'Provincial Waste Strategies', dataKey: 'strategies', group: 'programs_planning', cols: [
    { key: 'title', label: 'Title' },
    { key: 'status', label: 'Status' },
  ]},
  { key: 'action_plans', label: 'Provincial Action Plans', dataKey: 'action_plans', group: 'programs_planning', cols: [
    { key: 'title', label: 'Title' },
    { key: 'status', label: 'Status' },
  ]},
  { key: 'waste_programs', label: 'Provincial Waste Programs', dataKey: 'waste_programs', group: 'programs_planning', cols: [
    { key: 'name', label: 'Program' },
    { key: 'status', label: 'Status' },
  ]},
  { key: 'awareness_programs', label: 'Awareness Programs', dataKey: 'awareness_programs', group: 'programs_planning', cols: [
    { key: 'name', label: 'Program' },
  ]},
  { key: 'collection_programs', label: 'Collection Programs', dataKey: 'collection_programs', group: 'programs_planning', cols: [
    { key: 'name', label: 'Program' },
    { key: 'collection_method', label: 'Method' },
  ]},
  { key: 'recycling_programs', label: 'Recycling Programs', dataKey: 'recycling_programs', group: 'programs_planning', cols: [
    { key: 'name', label: 'Program' },
    { key: 'recycling_type', label: 'Type' },
  ]},
]

export const PROVINCIAL_PORTAL_PROJECT_TYPES = [
  { key: 'j_prism_3', label: 'J-JRISMS (J-PRISM 3)', filterType: 'j_prism_3' },
  { key: 'provincial', label: 'Provincial Projects', filterType: 'provincial' },
  { key: 'donor', label: 'Donor Projects', filterType: 'donor' },
  { key: 'community', label: 'Community Projects', filterType: 'community' },
  { key: 'awareness_campaign', label: 'Awareness Campaigns', filterType: 'awareness_campaign' },
]

export const PROVINCIAL_PORTAL_PROJECT_COLS = [
  { key: 'name', label: 'Project' },
  { key: 'project_type_display', label: 'Type' },
  { key: 'implementing_agency', label: 'Implementing Agency' },
  { key: 'donor_agency', label: 'Donor' },
  { key: 'start_date', label: 'Start' },
  { key: 'status', label: 'Status' },
]

export const PROVINCIAL_PORTAL_ACTIVITY_MODULES = [
  { key: 'collections', label: 'Collection', dataKey: 'collections', cols: [
    { key: 'collection_date', label: 'Date' },
    { key: 'category_name', label: 'Category' },
    { key: 'quantity_tons', label: 'Tons' },
  ]},
  { key: 'disposals', label: 'Disposal', dataKey: 'disposals', cols: [
    { key: 'disposal_date', label: 'Date' },
    { key: 'disposal_method', label: 'Method' },
    { key: 'quantity_tons', label: 'Tons' },
  ]},
  { key: 'recycling', label: 'Recycling', dataKey: 'recycling', cols: [
    { key: 'activity_date', label: 'Date' },
    { key: 'category_name', label: 'Category' },
    { key: 'quantity_tons', label: 'Tons' },
  ]},
  { key: 'composting', label: 'Composting', dataKey: 'composting', cols: [
    { key: 'activity_date', label: 'Date' },
    { key: 'quantity_tons', label: 'Tons' },
  ]},
  { key: 'characterization', label: 'Waste Characterization', dataKey: 'characterization', cols: [
    { key: 'study_date', label: 'Date' },
    { key: 'study_location', label: 'Location' },
  ]},
  { key: 'composition', label: 'Composition Analysis', dataKey: 'composition', cols: [
    { key: 'analysis_date', label: 'Date' },
    { key: 'organic_percent', label: 'Organic %' },
    { key: 'plastic_percent', label: 'Plastic %' },
  ]},
  { key: 'awareness_education', label: 'Awareness & Education', dataKey: 'awareness_education', cols: [
    { key: 'event_date', label: 'Date' },
    { key: 'topic', label: 'Topic' },
    { key: 'participants_count', label: 'Participants' },
  ]},
  { key: 'monitoring', label: 'Monitoring', dataKey: 'monitoring', cols: [
    { key: 'monitoring_date', label: 'Date' },
    { key: 'parameter', label: 'Parameter' },
    { key: 'compliance_status', label: 'Status' },
  ]},
  { key: 'enforcement', label: 'Enforcement', dataKey: 'enforcement', cols: [
    { key: 'activity_date', label: 'Date' },
    { key: 'activity_type', label: 'Type' },
  ]},
]

export const PROVINCIAL_PORTAL_SECTIONS = [
  {
    id: 'programs-planning',
    label: 'Programs & Planning',
    description: 'Ordinances, strategies, action plans, provincial programs, and projects',
    anchor: 'programs-planning',
  },
  {
    id: 'waste-categories',
    label: 'Waste Categories',
    description: 'National waste classification framework used for provincial data entry',
    anchor: 'waste-categories',
  },
  {
    id: 'waste-activities',
    label: 'Waste Activities',
    description: 'Collection, disposal, recycling, composting, and other provincial activity records',
    anchor: 'waste-activities',
  },
  {
    id: 'waste-facilities',
    label: 'Waste Facilities',
    description: 'Landfills, dumpsites, transfer stations, and other provincial facilities',
    anchor: 'waste-facilities',
  },
]

/** @deprecated Use PROVINCIAL_PORTAL_PROGRAM_MODULES */
export const PROVINCIAL_PORTAL_MODULES = PROVINCIAL_PORTAL_PROGRAM_MODULES

/** Public navigation — before staff login */
export const PUBLIC_NAV_ITEMS = [
  { path: '/', label: 'Home', icon: 'home', end: true },
  { path: '/search', label: 'Search Database', icon: 'search' },
  { path: '/about', label: 'About ECD', icon: 'about' },
  { path: '/complaints', label: 'Complaints & Enforcement', icon: 'complaints' },
  { path: '/public-information', label: 'Public Information', icon: 'info' },
  { path: '/request-resources', label: 'Request Resources / Data', icon: 'request' },
  { path: '/contact', label: 'Contact ECD', icon: 'contact' },
  { action: 'staff-login', label: 'Staff Login', icon: 'login' },
]

/** Staff navigation — after login (national administrators) */
export const STAFF_NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: 'dashboard', end: true },
  { path: '/search', label: 'Search Database', icon: 'search' },
  { path: '/provinces', label: 'Provinces', icon: 'provinces' },
  { path: '/waste-management', label: 'Waste Management', icon: 'wasteManagement' },
  { path: '/gis', label: 'GIS Mapping', icon: 'gis' },
  { path: '/projects', label: 'Programs & Projects', icon: 'projects' },
  { path: '/complaints', label: 'Complaints & Enforcement', icon: 'complaints' },
  { path: '/compliance', label: 'Compliance & Regulatory', icon: 'compliance' },
  { path: '/reports', label: 'Reports', icon: 'reports' },
  { path: '/resources', label: 'Resources', icon: 'resources' },
  { path: '/data-import-export', label: 'Data Import/Export', icon: 'dataImportExport' },
  { path: '/administration', label: 'Administration', icon: 'administration' },
  { action: 'logout', label: 'Logout', icon: 'logout' },
]

/** Provincial staff — own province portal, hub, categories, activities, facilities */
export const PROVINCIAL_STAFF_NAV_ITEMS = [
  { path: '/provincial-portal', label: 'Provincial Portal', icon: 'provinces' },
  { path: '/search', label: 'Search Database', icon: 'search' },
  { path: '/provincial-hub', label: 'Provincial Hub', icon: 'wasteManagement' },
  { path: '/categories', label: 'Waste Categories', icon: 'categories' },
  { path: '/activities', label: 'Waste Activities', icon: 'activities' },
  { path: '/facilities', label: 'Waste Facilities', icon: 'facilities' },
  { path: '/compliance', label: 'Compliance & Regulatory', icon: 'compliance' },
  { path: '/resources', label: 'Resources & Documents', icon: 'resources' },
  { path: '/data-import-export', label: 'Data Import/Export', icon: 'dataImportExport' },
  { action: 'logout', label: 'Logout', icon: 'logout' },
]

export function getNavItemsForUser(user) {
  if (user?.is_staff) {
    if (user.portal_scope === 'provincial') {
      const province = user.province_name || 'Provincial'
      return PROVINCIAL_STAFF_NAV_ITEMS.map((item) => {
        if (item.path === '/provincial-portal') {
          return { ...item, label: `${province} Portal` }
        }
        if (item.path === '/provincial-hub') {
          return { ...item, label: `${province} Hub` }
        }
        return item
      })
    }
    return STAFF_NAV_ITEMS
  }
  return PUBLIC_NAV_ITEMS
}

/** @deprecated Use getNavItemsForUser */
export function getNavSectionsForUser(user) {
  const items = getNavItemsForUser(user)
  return [{ id: 'main', items }]
}

export const ACTIVITY_TYPES = [
  'Collection', 'Disposal', 'Recycling', 'Composting',
  'Waste Characterization', 'Composition Analysis',
  'Awareness & Education', 'Monitoring', 'Enforcement',
]

export const FACILITY_TYPES = [
  'Landfills', 'Dumpsites', 'Transfer Stations',
  'Recycling Centers', 'Compost Facilities', 'Waste Collection Points',
]

export const GIS_TYPES = [
  'Waste Sites', 'Collection Routes', 'Illegal Dumping Sites',
  'Recycling Facilities', 'Provincial Maps', 'Environmental Risk Areas',
]
