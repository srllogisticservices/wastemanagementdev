"""Searchable entity registry for the global portal search."""

from django.db.models import Q

from apps.compliance.models import (
    ChemicalInventory,
    ComplianceReport,
    PlasticBanPermit,
    WasteDischargeLicence,
    WasteSurvey,
)
from apps.complaints.models import PublicComplaint
from apps.facilities.models import WasteFacility
from apps.geography.models import GISLocation, Province
from apps.ordinances.models import ProvincialOrdinance, ProvincialStrategy
from apps.programs.models import ProvincialWasteProgram
from apps.projects.models import Project
from apps.resources.models import Document
from apps.waste_activities.models import WasteCollection, RecyclingActivity
from apps.waste_categories.models import WasteCategory


def _province_name(obj):
    if hasattr(obj, 'province') and obj.province:
        return obj.province.name
    return None


def _facility_subtitle(obj):
    parts = [obj.get_facility_type_display(), obj.get_status_display()]
    pn = _province_name(obj)
    if pn:
        parts.append(pn)
    return ' · '.join(parts)


def _project_subtitle(obj):
    parts = [obj.get_project_type_display(), obj.get_status_display()]
    pn = _province_name(obj)
    if pn:
        parts.append(pn)
    return ' · '.join(parts)


def _document_subtitle(obj):
    parts = [obj.get_document_type_display()]
    pn = _province_name(obj)
    if pn:
        parts.append(pn)
    elif not obj.province_id:
        parts.append('National')
    return ' · '.join(parts)


def _complaint_subtitle(obj):
    return f'{obj.get_complaint_type_display()} · {obj.get_status_display()} · {obj.province.name}'


def _gis_subtitle(obj):
    return f'{obj.get_location_type_display()} · {obj.province.name}'


def _collection_subtitle(obj):
    cat = getattr(obj.category, 'name', '') if obj.category_id else ''
    return f'{obj.collection_date} · {cat} · {obj.province.name}'


def _recycling_subtitle(obj):
    cat = getattr(obj.category, 'name', '') if obj.category_id else ''
    return f'{obj.activity_date} · {cat} · {obj.province.name}'


def _ordinance_subtitle(obj):
    return f'{obj.get_status_display()} · {obj.province.name}'


def _program_subtitle(obj):
    return f'{obj.get_status_display()} · {obj.province.name}'


def _category_subtitle(obj):
    return obj.code or 'National category'


def _province_subtitle(obj):
    return f'{obj.code} · Solomon Islands'


SEARCH_ENTITIES = [
    {
        'key': 'province',
        'label': 'Province',
        'model': Province,
        'text_fields': ['name', 'code', 'description'],
        'title': lambda o: o.name,
        'subtitle': _province_subtitle,
        'date_field': None,
        'detail_path': '/provinces',
        'staff_only': False,
        'public_ok': True,
    },
    {
        'key': 'facility',
        'label': 'Waste Facility',
        'model': WasteFacility,
        'text_fields': ['name', 'operator', 'description', 'status'],
        'title': lambda o: o.name,
        'subtitle': _facility_subtitle,
        'date_field': 'commissioned_date',
        'detail_path': '/facilities',
        'type_field': 'facility_type',
        'status_field': 'status',
        'staff_only': False,
        'public_ok': True,
    },
    {
        'key': 'project',
        'label': 'Project',
        'model': Project,
        'text_fields': ['name', 'description', 'implementing_agency', 'donor_agency', 'status'],
        'title': lambda o: o.name,
        'subtitle': _project_subtitle,
        'date_field': 'start_date',
        'detail_path': '/projects',
        'type_field': 'project_type',
        'status_field': 'status',
        'staff_only': False,
        'public_ok': True,
    },
    {
        'key': 'document',
        'label': 'Document',
        'model': Document,
        'text_fields': ['title', 'author', 'description'],
        'title': lambda o: o.title,
        'subtitle': _document_subtitle,
        'date_field': 'published_date',
        'detail_path': '/resources',
        'type_field': 'document_type',
        'staff_only': False,
        'public_ok': True,
        'public_filter': {'is_public': True},
    },
    {
        'key': 'gis_location',
        'label': 'GIS Location',
        'model': GISLocation,
        'text_fields': ['location_name', 'description', 'risk_level'],
        'title': lambda o: o.location_name,
        'subtitle': _gis_subtitle,
        'date_field': None,
        'detail_path': '/gis',
        'type_field': 'location_type',
        'staff_only': False,
        'public_ok': True,
    },
    {
        'key': 'collection',
        'label': 'Waste Collection',
        'model': WasteCollection,
        'text_fields': ['location_description', 'notes'],
        'title': lambda o: f'Collection — {o.collection_date}',
        'subtitle': _collection_subtitle,
        'date_field': 'collection_date',
        'detail_path': '/activities',
        'staff_only': False,
        'public_ok': True,
    },
    {
        'key': 'recycling',
        'label': 'Recycling Activity',
        'model': RecyclingActivity,
        'text_fields': ['material_recovered', 'notes'],
        'title': lambda o: f'Recycling — {o.activity_date}',
        'subtitle': _recycling_subtitle,
        'date_field': 'activity_date',
        'detail_path': '/activities',
        'staff_only': False,
        'public_ok': True,
    },
    {
        'key': 'ordinance',
        'label': 'Provincial Ordinance',
        'model': ProvincialOrdinance,
        'text_fields': ['title', 'ordinance_number', 'description'],
        'title': lambda o: o.title,
        'subtitle': _ordinance_subtitle,
        'date_field': 'start_date',
        'detail_path': '/provincial-portal',
        'status_field': 'status',
        'staff_only': False,
        'public_ok': True,
    },
    {
        'key': 'strategy',
        'label': 'Provincial Strategy',
        'model': ProvincialStrategy,
        'text_fields': ['title', 'description'],
        'title': lambda o: o.title,
        'subtitle': _ordinance_subtitle,
        'date_field': 'start_date',
        'detail_path': '/provincial-portal',
        'status_field': 'status',
        'staff_only': False,
        'public_ok': True,
    },
    {
        'key': 'waste_program',
        'label': 'Waste Program',
        'model': ProvincialWasteProgram,
        'text_fields': ['name', 'description'],
        'title': lambda o: o.name,
        'subtitle': _program_subtitle,
        'date_field': None,
        'detail_path': '/provincial-portal',
        'status_field': 'status',
        'staff_only': False,
        'public_ok': True,
    },
    {
        'key': 'category',
        'label': 'Waste Category',
        'model': WasteCategory,
        'text_fields': ['name', 'code', 'description'],
        'title': lambda o: o.name,
        'subtitle': _category_subtitle,
        'date_field': None,
        'detail_path': '/categories',
        'staff_only': False,
        'public_ok': True,
    },
    {
        'key': 'complaint',
        'label': 'Public Complaint',
        'model': PublicComplaint,
        'text_fields': ['complainant_name', 'description', 'complaint_type', 'status'],
        'title': lambda o: f'Complaint — {o.get_complaint_type_display()}',
        'subtitle': _complaint_subtitle,
        'date_field': 'reported_date',
        'detail_path': '/complaints',
        'type_field': 'complaint_type',
        'status_field': 'status',
        'staff_only': True,
        'public_ok': False,
    },
    {
        'key': 'discharge_licence',
        'label': 'Waste Discharge Licence',
        'model': WasteDischargeLicence,
        'text_fields': ['licence_number', 'holder_name', 'discharge_location', 'waste_type'],
        'title': lambda o: o.licence_number,
        'subtitle': lambda o: f'{o.holder_name} · {o.province.name}',
        'date_field': 'issued_date',
        'detail_path': '/compliance',
        'staff_only': False,
        'public_ok': True,
    },
    {
        'key': 'plastic_ban_permit',
        'label': 'Plastic Ban Permit',
        'model': PlasticBanPermit,
        'text_fields': ['permit_number', 'holder_name', 'plastic_type', 'purpose'],
        'title': lambda o: o.permit_number,
        'subtitle': lambda o: f'{o.holder_name} · {o.province.name}',
        'date_field': 'issued_date',
        'detail_path': '/compliance',
        'staff_only': False,
        'public_ok': True,
    },
    {
        'key': 'waste_survey',
        'label': 'Waste Survey',
        'model': WasteSurvey,
        'text_fields': ['survey_name', 'location', 'methodology', 'findings_summary'],
        'title': lambda o: o.survey_name,
        'subtitle': lambda o: f'{o.get_survey_type_display()} · {o.province.name}',
        'date_field': 'start_date',
        'detail_path': '/compliance',
        'staff_only': False,
        'public_ok': True,
    },
    {
        'key': 'compliance_report',
        'label': 'Compliance Report',
        'model': ComplianceReport,
        'text_fields': ['title', 'summary', 'author', 'reporting_period'],
        'title': lambda o: o.title,
        'subtitle': lambda o: o.get_report_type_display(),
        'date_field': 'submitted_date',
        'detail_path': '/compliance',
        'staff_only': False,
        'public_ok': True,
    },
    {
        'key': 'chemical_inventory',
        'label': 'Chemical Inventory',
        'model': ChemicalInventory,
        'text_fields': ['chemical_name', 'cas_number', 'storage_location', 'facility_name'],
        'title': lambda o: o.chemical_name,
        'subtitle': lambda o: f'{o.province.name} · {o.inventory_date}',
        'date_field': 'inventory_date',
        'detail_path': '/compliance',
        'staff_only': False,
        'public_ok': True,
    },
]

ENTITY_BY_KEY = {e['key']: e for e in SEARCH_ENTITIES}


def build_text_query(text, fields):
    query = Q()
    for field in fields:
        query |= Q(**{f'{field}__icontains': text})
    return query
