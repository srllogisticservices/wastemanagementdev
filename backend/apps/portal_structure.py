"""
Waste Management Database Portal - Official System Structure
Aligned with the national waste management framework.
"""

PORTAL_STRUCTURE = {
    'dashboard': {
        'label': 'Dashboard',
        'sections': [
            'National Statistics',
            'KPI Monitoring',
            'GIS Maps',
            'Reports & Analytics',
            'Provincial Performance',
        ],
    },
    'provinces': {
        'label': 'Provinces',
        'items': [
            'Malaita', 'Guadalcanal', 'Western', 'Choiseul', 'Isabel',
            'Makira-Ulawa', 'Temotu', 'Rennell & Bellona', 'Central',
            'Honiara City Council',
        ],
        'provincial_modules': [
            'Provincial Ordinances',
            'Provincial Waste Strategies',
            'Provincial Action Plans',
            'Provincial Waste Programs',
            'Awareness Programs',
            'Collection Programs',
            'Recycling Programs',
            'Waste Categories',
            'Waste Management Activities',
            'Waste Facilities',
        ],
    },
    'waste_categories': {
        'label': 'Waste Categories',
        'categories': {
            'Solid Waste': [
                'Household Waste', 'Commercial Waste', 'Market Waste',
                'Plastic Waste', 'Organic Waste', 'Municipal Waste',
            ],
            'Liquid Waste': [
                'Septic Waste', 'Wastewater', 'Industrial Liquid Waste',
            ],
            'Healthcare Waste': [
                'Infectious Waste', 'Sharps', 'Pharmaceutical Waste', 'Pathological Waste',
            ],
            'E-Waste': [
                'Computers', 'Mobile Phones', 'Batteries', 'Electronic Equipment',
            ],
            'Hazardous Waste': [
                'Chemicals', 'Oil & Lubricants', 'Pesticides', 'Toxic Materials',
            ],
        },
    },
    'waste_activities': {
        'label': 'Waste Management Activities',
        'items': [
            'Collection', 'Disposal', 'Recycling', 'Composting',
            'Waste Characterization', 'Composition Analysis',
            'Awareness & Education', 'Monitoring', 'Enforcement',
        ],
    },
    'waste_facilities': {
        'label': 'Waste Facilities',
        'items': [
            'Landfills', 'Dumpsites', 'Transfer Stations', 'Recycling Centers',
            'Compost Facilities', 'Waste Collection Points',
        ],
    },
    'gis_mapping': {
        'label': 'GIS Mapping',
        'items': [
            'Waste Sites', 'Collection Routes', 'Illegal Dumping Sites',
            'Recycling Facilities', 'Provincial Maps', 'Environmental Risk Areas',
        ],
    },
    'projects_programs': {
        'label': 'Projects & Programs',
        'items': [
            'J-PRISM 3', 'Provincial Projects', 'Donor Projects',
            'Community Projects', 'Awareness Campaigns',
        ],
    },
    'monitoring_reporting': {
        'label': 'Monitoring & Reporting',
        'items': [
            'Waste Generation Reports', 'Recycling Reports', 'Collection Reports',
            'Provincial Reports', 'National Reports', 'Dashboard Analytics',
        ],
    },
    'complaints_enforcement': {
        'label': 'Complaints & Enforcement',
        'items': [
            'Public Complaints', 'Illegal Dumping', 'Enforcement Actions',
            'Inspections', 'Compliance Monitoring', 'Notices & Penalties',
        ],
    },
    'resources_documents': {
        'label': 'Resources & Documents',
        'items': [
            'Ordinances', 'Policies', 'Strategies', 'Guidelines',
            'Research Reports', 'Training Materials',
        ],
    },
    'administration': {
        'label': 'Administration',
        'items': [
            'Users', 'Roles', 'Permissions', 'Audit Logs',
            'Data Import/Export', 'System Settings', 'Backup & Recovery',
        ],
    },
}

SOLOMON_PROVINCES = [
    ('Malaita', 'MAL', 'Malaita Province waste management'),
    ('Guadalcanal', 'GUA', 'Guadalcanal Province waste management'),
    ('Western', 'WES', 'Western Province waste management'),
    ('Choiseul', 'CHO', 'Choiseul Province waste management'),
    ('Isabel', 'ISA', 'Isabel Province waste management'),
    ('Makira-Ulawa', 'MKU', 'Makira-Ulawa Province waste management'),
    ('Temotu', 'TEM', 'Temotu Province waste management'),
    ('Rennell & Bellona', 'RNB', 'Rennell and Bellona Province waste management'),
    ('Central', 'CEN', 'Central Province waste management'),
    ('Honiara City Council', 'HCC', 'Honiara City Council municipal waste management and services'),
]

WASTE_CATEGORY_TREE = {
    'SOLID': {
        'name': 'Solid Waste',
        'description': 'Municipal and industrial solid waste',
        'subcategories': [
            ('Household Waste', 'HH', 'Residential household waste'),
            ('Commercial Waste', 'COM', 'Commercial and business waste'),
            ('Market Waste', 'MKT', 'Market and trading waste'),
            ('Plastic Waste', 'PLA', 'Plastic packaging and containers'),
            ('Organic Waste', 'ORG', 'Food and garden organic waste'),
            ('Municipal Waste', 'MUN', 'General municipal solid waste'),
        ],
    },
    'LIQUID': {
        'name': 'Liquid Waste',
        'description': 'Wastewater and liquid effluents',
        'subcategories': [
            ('Septic Waste', 'SEP', 'Septic tank waste'),
            ('Wastewater', 'WW', 'Domestic and municipal wastewater'),
            ('Industrial Liquid Waste', 'ILW', 'Industrial liquid effluents'),
        ],
    },
    'HEALTH': {
        'name': 'Healthcare Waste',
        'description': 'Medical and clinical waste',
        'subcategories': [
            ('Infectious Waste', 'INF', 'Infectious medical waste'),
            ('Sharps', 'SHP', 'Needles and sharp objects'),
            ('Pharmaceutical Waste', 'PHR', 'Expired and unused medicines'),
            ('Pathological Waste', 'PTH', 'Human tissues and pathological waste'),
        ],
    },
    'EWASTE': {
        'name': 'E-Waste',
        'description': 'Electronic and electrical waste',
        'subcategories': [
            ('Computers', 'PC', 'Computers and peripherals'),
            ('Mobile Phones', 'MOB', 'Mobile phones and tablets'),
            ('Batteries', 'BAT', 'Battery waste'),
            ('Electronic Equipment', 'EEQ', 'General electronic equipment'),
        ],
    },
    'HAZARD': {
        'name': 'Hazardous Waste',
        'description': 'Toxic and hazardous materials',
        'subcategories': [
            ('Chemicals', 'CHEM', 'Chemical waste'),
            ('Oil & Lubricants', 'OIL', 'Oil and lubricant waste'),
            ('Pesticides', 'PEST', 'Pesticide and agrochemical waste'),
            ('Toxic Materials', 'TOX', 'Toxic and hazardous materials'),
        ],
    },
}
