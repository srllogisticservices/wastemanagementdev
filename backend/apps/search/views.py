"""Global database search API."""

from django.db.models import Q
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.administration.scoping import filter_by_staff_province, get_staff_profile
from apps.complaints.models import PublicComplaint
from apps.facilities.models import WasteFacility
from apps.geography.models import GISLocation, Province
from apps.projects.models import Project
from apps.resources.models import Document

from .registry import ENTITY_BY_KEY, SEARCH_ENTITIES, build_text_query

HITS_PER_TYPE = 15
MAX_HITS = 100


def _is_staff_user(user):
    profile = get_staff_profile(user)
    return profile is not None and profile.is_active


def _serialize_hit(entity_cfg, obj):
    date_field = entity_cfg.get('date_field')
    date_val = getattr(obj, date_field, None) if date_field else None
    province_id = getattr(obj, 'province_id', None)
    province_name = None
    if province_id and hasattr(obj, 'province'):
        province_name = obj.province.name

    detail_path = entity_cfg['detail_path']
    if province_id and detail_path == '/provincial-portal':
        detail_path = f'/provincial-portal?province={province_id}'

    return {
        'entity_type': entity_cfg['key'],
        'entity_label': entity_cfg['label'],
        'id': obj.pk,
        'title': entity_cfg['title'](obj),
        'subtitle': entity_cfg['subtitle'](obj),
        'province_id': province_id,
        'province_name': province_name,
        'date': date_val.isoformat() if date_val else None,
        'detail_path': detail_path,
    }


def _apply_filters(queryset, entity_cfg, params):
    if entity_cfg.get('type_field') and params.get('type'):
        queryset = queryset.filter(**{entity_cfg['type_field']: params['type']})
    if entity_cfg.get('status_field') and params.get('status'):
        queryset = queryset.filter(**{entity_cfg['status_field']: params['status']})

    date_field = entity_cfg.get('date_field')
    if date_field and params.get('date_from'):
        queryset = queryset.filter(**{f'{date_field}__gte': params['date_from']})
    if date_field and params.get('date_to'):
        queryset = queryset.filter(**{f'{date_field}__lte': params['date_to']})

    return queryset


def _search_entity(entity_cfg, user, text, params, province_id):
    if entity_cfg.get('staff_only') and not _is_staff_user(user):
        return []

    if not _is_staff_user(user) and not entity_cfg.get('public_ok', True):
        return []

    model = entity_cfg['model']
    queryset = model.objects.all()

    if entity_cfg.get('public_filter') and not _is_staff_user(user):
        queryset = queryset.filter(**entity_cfg['public_filter'])

    queryset = filter_by_staff_province(queryset, user)

    if province_id and hasattr(model, 'province_id'):
        queryset = queryset.filter(province_id=province_id)
    elif province_id and model.__name__ == 'Province':
        queryset = queryset.filter(pk=province_id)

    queryset = _apply_filters(queryset, entity_cfg, params)

    if text:
        queryset = queryset.filter(build_text_query(text, entity_cfg['text_fields']))
    elif not params.get('type') and not params.get('status') and not params.get('date_from'):
        return []

    if hasattr(model, 'province_id'):
        queryset = queryset.select_related('province')
    if hasattr(model, 'category_id'):
        queryset = queryset.select_related('category')

    hits = []
    for obj in queryset[:HITS_PER_TYPE]:
        hits.append(_serialize_hit(entity_cfg, obj))
    return hits


@api_view(['GET'])
@permission_classes([AllowAny])
def search_filters(request):
    """Return filter options for the search UI."""
    staff = _is_staff_user(request.user)
    profile = get_staff_profile(request.user)

    entity_types = [
        {'key': e['key'], 'label': e['label']}
        for e in SEARCH_ENTITIES
        if (e.get('public_ok') or staff) and (not e.get('staff_only') or staff)
    ]

    provinces = list(
        Province.objects.filter(is_active=True).order_by('name').values('id', 'name', 'code')
    )
    if profile and profile.staff_type == 'provincial' and profile.province_id:
        provinces = [p for p in provinces if p['id'] == profile.province_id]

    return Response({
        'entity_types': entity_types,
        'provinces': provinces,
        'facility_types': [
            {'key': k, 'label': v} for k, v in WasteFacility.FACILITY_TYPES
        ],
        'project_types': [
            {'key': k, 'label': v} for k, v in Project.PROJECT_TYPES
        ],
        'project_statuses': [
            {'key': k, 'label': v} for k, v in Project.STATUS_CHOICES
        ],
        'document_types': [
            {'key': k, 'label': v} for k, v in Document.DOCUMENT_TYPES
        ],
        'location_types': [
            {'key': k, 'label': v} for k, v in GISLocation._meta.get_field('location_type').choices
        ],
        'complaint_types': [
            {'key': k, 'label': v} for k, v in PublicComplaint._meta.get_field('complaint_type').choices
        ],
        'complaint_statuses': [
            {'key': k, 'label': v} for k, v in PublicComplaint._meta.get_field('status').choices
        ],
        'facility_statuses': [
            {'key': k, 'label': v} for k, v in WasteFacility._meta.get_field('status').choices
        ],
        'is_staff': staff,
        'scoped_province_id': profile.province_id if profile and profile.staff_type == 'provincial' else None,
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def global_search(request):
    """
    Search across portal database records.

    Query params:
      q — search text (optional if filters applied)
      entity_type — single entity key or comma-separated keys
      province — province ID
      type — facility_type, project_type, document_type, location_type, or complaint_type
      status — status filter where applicable
      date_from, date_to — date range on primary date field
    """
    text = (request.query_params.get('q') or '').strip()
    entity_param = (request.query_params.get('entity_type') or '').strip()
    province_param = request.query_params.get('province')
    type_param = (request.query_params.get('type') or '').strip()
    status_param = (request.query_params.get('status') or '').strip()
    date_from = (request.query_params.get('date_from') or '').strip()
    date_to = (request.query_params.get('date_to') or '').strip()

    params = {
        'type': type_param,
        'status': status_param,
        'date_from': date_from or None,
        'date_to': date_to or None,
    }

    has_filter = bool(type_param or status_param or date_from or date_to or province_param)

    if len(text) < 2 and not has_filter and not entity_param:
        return Response({
            'count': 0,
            'hits': [],
            'facets': {},
            'query': text,
            'message': 'Enter at least 2 characters or select a filter.',
        })

    province_id = int(province_param) if province_param and province_param.isdigit() else None

    if entity_param:
        keys = [k.strip() for k in entity_param.split(',') if k.strip() in ENTITY_BY_KEY]
    else:
        keys = [e['key'] for e in SEARCH_ENTITIES]

    all_hits = []
    facets = {}

    for key in keys:
        entity_cfg = ENTITY_BY_KEY.get(key)
        if not entity_cfg:
            continue
        hits = _search_entity(entity_cfg, request.user, text, params, province_id)
        if hits:
            facets[key] = len(hits)
            all_hits.extend(hits)

    all_hits.sort(key=lambda h: (h.get('date') or '', h['title']), reverse=True)
    all_hits = all_hits[:MAX_HITS]

    return Response({
        'count': len(all_hits),
        'hits': all_hits,
        'facets': facets,
        'query': text,
    })
