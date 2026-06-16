"""
Provincial performance trends and weighted ranking for ECD / J-PRISM 3 dashboards.

Ranking weights:
  40% Collection volume
  30% Recycling volume
  20% Complaint resolution rate
  10% Project delivery rate
"""

from calendar import month_name
from datetime import date

from django.db.models import Count, Q, Sum
from django.db.models.functions import TruncMonth

from apps.complaints.models import PublicComplaint
from apps.geography.models import Province
from apps.projects.models import Project
from apps.waste_activities.models import RecyclingActivity, WasteCollection

RANKING_WEIGHTS = {
    'collection': 0.40,
    'recycling': 0.30,
    'complaint_resolution': 0.20,
    'project_delivery': 0.10,
}

RESOLVED_COMPLAINT_STATUSES = ('resolved', 'closed')
ACTIVE_PROJECT_STATUSES = ('planned', 'active', 'completed')


def _month_bounds(year, month):
    start = date(year, month, 1)
    if month == 12:
        end = date(year + 1, 1, 1)
    else:
        end = date(year, month + 1, 1)
    return start, end


def _normalize_scores(values):
    """Scale values to 0–100 relative to the best-performing province."""
    if not values:
        return {}
    max_value = max(values.values()) if values else 0
    if max_value <= 0:
        return {key: 0.0 for key in values}
    return {key: round((val / max_value) * 100, 2) for key, val in values.items()}


def _complaint_resolution_rate(province, start, end):
    qs = PublicComplaint.objects.filter(
        province=province,
        reported_date__gte=start,
        reported_date__lt=end,
    )
    total = qs.count()
    if total == 0:
        return 100.0
    resolved = qs.filter(status__in=RESOLVED_COMPLAINT_STATUSES).count()
    return round((resolved / total) * 100, 2)


def _project_delivery_rate(province, start, end):
    """Share of province projects completed among all tracked project statuses."""
    qs = Project.objects.filter(province=province).exclude(status='suspended')
    qs = qs.filter(
        Q(start_date__lt=end)
        & (Q(end_date__isnull=True) | Q(end_date__gte=start))
    )
    total = qs.count()
    if total == 0:
        return 0.0
    completed = qs.filter(status='completed').count()
    return round((completed / total) * 100, 2)


def _province_metrics(province, start, end):
    collection = WasteCollection.objects.filter(
        province=province,
        collection_date__gte=start,
        collection_date__lt=end,
    ).aggregate(total=Sum('quantity_tons'))['total'] or 0

    recycling = RecyclingActivity.objects.filter(
        province=province,
        activity_date__gte=start,
        activity_date__lt=end,
    ).aggregate(total=Sum('quantity_tons'))['total'] or 0

    complaints = PublicComplaint.objects.filter(
        province=province,
        reported_date__gte=start,
        reported_date__lt=end,
    ).count()

    return {
        'id': province.id,
        'name': province.name,
        'code': province.code,
        'collection_tons': float(collection),
        'recycling_tons': float(recycling),
        'complaints': complaints,
        'complaint_resolution_rate': _complaint_resolution_rate(province, start, end),
        'project_delivery_rate': _project_delivery_rate(province, start, end),
    }


def compute_provincial_ranking(year=None, month=None, province_ids=None):
    """Compare provinces for one month and return weighted ranking."""
    today = date.today()
    year = year or today.year
    month = month or today.month
    start, end = _month_bounds(year, month)

    provinces = Province.objects.filter(is_active=True).order_by('name')
    if province_ids:
        provinces = provinces.filter(pk__in=province_ids)

    rows = [_province_metrics(province, start, end) for province in provinces]

    collection_scores = _normalize_scores({r['code']: r['collection_tons'] for r in rows})
    recycling_scores = _normalize_scores({r['code']: r['recycling_tons'] for r in rows})

    for row in rows:
        code = row['code']
        component_scores = {
            'collection': collection_scores.get(code, 0),
            'recycling': recycling_scores.get(code, 0),
            'complaint_resolution': row['complaint_resolution_rate'],
            'project_delivery': row['project_delivery_rate'],
        }
        total_score = round(
            component_scores['collection'] * RANKING_WEIGHTS['collection']
            + component_scores['recycling'] * RANKING_WEIGHTS['recycling']
            + component_scores['complaint_resolution'] * RANKING_WEIGHTS['complaint_resolution']
            + component_scores['project_delivery'] * RANKING_WEIGHTS['project_delivery'],
            2,
        )
        row['scores'] = {**component_scores, 'total': total_score}

    ranked = sorted(rows, key=lambda r: r['scores']['total'], reverse=True)
    for index, row in enumerate(ranked, start=1):
        row['rank'] = index

    return {
        'period': {
            'year': year,
            'month': month,
            'label': f'{month_name[month]} {year}',
            'start_date': start.isoformat(),
            'end_date': end.isoformat(),
        },
        'weights': RANKING_WEIGHTS,
        'provinces': ranked,
    }


def compute_monthly_trends(months=12, province_ids=None):
    """Return month-by-month collection, recycling, and complaints per province."""
    provinces = Province.objects.filter(is_active=True).order_by('name')
    if province_ids:
        provinces = provinces.filter(pk__in=province_ids)

    collection_by_month = {
        (row['month'].year, row['month'].month, row['province_id']): float(row['total'] or 0)
        for row in WasteCollection.objects.annotate(month=TruncMonth('collection_date'))
        .values('month', 'province_id')
        .annotate(total=Sum('quantity_tons'))
        .order_by('-month')[: months * provinces.count()]
    }

    recycling_by_month = {
        (row['month'].year, row['month'].month, row['province_id']): float(row['total'] or 0)
        for row in RecyclingActivity.objects.annotate(month=TruncMonth('activity_date'))
        .values('month', 'province_id')
        .annotate(total=Sum('quantity_tons'))
        .order_by('-month')[: months * provinces.count()]
    }

    complaints_by_month = {
        (row['month'].year, row['month'].month, row['province_id']): row['total']
        for row in PublicComplaint.objects.annotate(month=TruncMonth('reported_date'))
        .values('month', 'province_id')
        .annotate(total=Count('id'))
        .order_by('-month')[: months * provinces.count()]
    }

    period_keys = sorted(
        set(collection_by_month) | set(recycling_by_month) | set(complaints_by_month),
        reverse=True,
    )[:months]

    trends = []
    for year, month, province_id in period_keys:
        province = provinces.filter(pk=province_id).first()
        if not province:
            continue
        trends.append({
            'year': year,
            'month': month,
            'period_label': f'{month_name[month]} {year}',
            'province_id': province_id,
            'province_name': province.name,
            'province_code': province.code,
            'collection_tons': collection_by_month.get((year, month, province_id), 0),
            'recycling_tons': recycling_by_month.get((year, month, province_id), 0),
            'complaints': complaints_by_month.get((year, month, province_id), 0),
        })

    return trends


def build_powerbi_dataset(year=None, month=None):
    """Flat rows for Power BI (Get Data → Web → JSON)."""
    ranking = compute_provincial_ranking(year=year, month=month)
    trends = compute_monthly_trends()

    summary_rows = []
    for row in ranking['provinces']:
        summary_rows.append({
            'period_label': ranking['period']['label'],
            'year': ranking['period']['year'],
            'month': ranking['period']['month'],
            'province': row['name'],
            'province_code': row['code'],
            'collection_tons': row['collection_tons'],
            'recycling_tons': row['recycling_tons'],
            'complaints': row['complaints'],
            'complaint_resolution_rate': row['complaint_resolution_rate'],
            'project_delivery_rate': row['project_delivery_rate'],
            'rank': row['rank'],
            'ranking_score': row['scores']['total'],
            'score_collection': row['scores']['collection'],
            'score_recycling': row['scores']['recycling'],
            'score_complaint_resolution': row['scores']['complaint_resolution'],
            'score_project_delivery': row['scores']['project_delivery'],
        })

    return {
        'ranking_weights': RANKING_WEIGHTS,
        'current_period': ranking['period'],
        'provincial_summary': summary_rows,
        'monthly_trends': trends,
        'ranking': ranking['provinces'],
    }
