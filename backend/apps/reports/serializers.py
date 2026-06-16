from django.db.models import Count, Sum
from rest_framework import serializers
from rest_framework.decorators import api_view
from rest_framework.response import Response

from apps.complaints.models import PublicComplaint
from apps.facilities.models import WasteFacility
from apps.geography.models import GISLocation, Province
from apps.projects.models import Project
from apps.administration.scoping import get_staff_profile
from apps.waste_activities.models import (
    AwarenessEducation,
    RecyclingActivity,
    WasteCollection,
    WasteDisposal,
)

from .provincial_performance import (
    RANKING_WEIGHTS,
    build_powerbi_dataset,
    compute_monthly_trends,
    compute_provincial_ranking,
)
from .models import DashboardAnalytics, MonitoringReport, NationalReports, ProvincialReports


class ProvincialReportsSerializer(serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)

    class Meta:
        model = ProvincialReports
        fields = '__all__'


class NationalReportsSerializer(serializers.ModelSerializer):
    class Meta:
        model = NationalReports
        fields = '__all__'


class DashboardAnalyticsSerializer(serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True, allow_null=True)
    category_name = serializers.CharField(source='category.name', read_only=True, allow_null=True)

    class Meta:
        model = DashboardAnalytics
        fields = '__all__'


class MonitoringReportSerializer(serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True, allow_null=True)
    report_category_display = serializers.CharField(source='get_report_category_display', read_only=True)

    class Meta:
        model = MonitoringReport
        fields = '__all__'


@api_view(['GET'])
def dashboard_summary(request):
    """National dashboard: statistics, KPIs, GIS, reports, provincial performance."""
    profile = get_staff_profile(request.user)
    province_filter = None
    if profile and profile.staff_type == 'provincial' and profile.province_id:
        province_filter = profile.province_id

    provinces_qs = Province.objects.filter(is_active=True)
    if province_filter:
        provinces_qs = provinces_qs.filter(pk=province_filter)
    provinces = provinces_qs.count()

    collection_qs = WasteCollection.objects.all()
    disposal_qs = WasteDisposal.objects.all()
    recycling_qs = RecyclingActivity.objects.all()
    awareness_qs = AwarenessEducation.objects.all()
    gis_qs = GISLocation.objects.filter(is_active=True)
    facilities_qs = WasteFacility.objects.filter(status='operational')
    complaints_qs = PublicComplaint.objects.filter(status__in=['received', 'investigating'])

    if province_filter:
        collection_qs = collection_qs.filter(province_id=province_filter)
        disposal_qs = disposal_qs.filter(province_id=province_filter)
        recycling_qs = recycling_qs.filter(province_id=province_filter)
        awareness_qs = awareness_qs.filter(province_id=province_filter)
        gis_qs = gis_qs.filter(province_id=province_filter)
        facilities_qs = facilities_qs.filter(province_id=province_filter)
        complaints_qs = complaints_qs.filter(province_id=province_filter)

    total_collection = collection_qs.aggregate(total=Sum('quantity_tons'))['total'] or 0
    total_disposal = disposal_qs.aggregate(total=Sum('quantity_tons'))['total'] or 0
    total_recycling = recycling_qs.aggregate(total=Sum('quantity_tons'))['total'] or 0
    total_awareness = awareness_qs.aggregate(total=Sum('participants_count'))['total'] or 0

    province_breakdown = []
    for province in provinces_qs:
        province_breakdown.append({
            'id': province.id,
            'name': province.name,
            'code': province.code,
            'collection_tons': WasteCollection.objects.filter(province=province).aggregate(
                total=Sum('quantity_tons')
            )['total'] or 0,
            'disposal_tons': WasteDisposal.objects.filter(province=province).aggregate(
                total=Sum('quantity_tons')
            )['total'] or 0,
            'recycling_tons': RecyclingActivity.objects.filter(province=province).aggregate(
                total=Sum('quantity_tons')
            )['total'] or 0,
            'complaints': PublicComplaint.objects.filter(province=province).count(),
            'facilities': WasteFacility.objects.filter(province=province).count(),
        })

    gis_by_type = list(
        gis_qs.values('location_type')
        .annotate(count=Count('id'))
        .order_by('-count')
    )

    kpi_filter = {}
    if province_filter:
        kpi_filter['province_id'] = province_filter
    kpis = list(DashboardAnalytics.objects.filter(**kpi_filter).select_related('province').order_by('-period_end')[:10].values(
        'metric_name', 'metric_value', 'unit', 'province__name'
    ))

    return Response({
        'national_statistics': {
            'provinces': provinces,
            'total_collection_tons': total_collection,
            'total_disposal_tons': total_disposal,
            'total_recycling_tons': total_recycling,
            'total_awareness_participants': total_awareness,
            'active_projects': Project.objects.filter(status='active').count(),
            'open_complaints': complaints_qs.count(),
            'gis_locations': gis_qs.count(),
            'facilities': facilities_qs.count(),
        },
        'kpi_monitoring': kpis,
        'gis_maps': gis_by_type,
        'provincial_performance': province_breakdown,
        'provincial_ranking': compute_provincial_ranking(
            province_ids=[province_filter] if province_filter else None,
        ),
        'provincial_trends': compute_monthly_trends(
            province_ids=[province_filter] if province_filter else None,
        ),
        'ranking_weights': RANKING_WEIGHTS,
        'powerbi_url': '/api/reports/powerbi/provincial-performance/',
        'provinces': provinces,
        'total_collection_tons': total_collection,
        'total_disposal_tons': total_disposal,
        'total_recycling_tons': total_recycling,
        'total_awareness_participants': total_awareness,
        'province_breakdown': province_breakdown,
    })


@api_view(['GET'])
def provincial_performance_ranking(request):
    """Monthly provincial comparison and weighted ranking."""
    profile = get_staff_profile(request.user)
    province_ids = None
    if profile and profile.staff_type == 'provincial' and profile.province_id:
        province_ids = [profile.province_id]

    year = request.query_params.get('year')
    month = request.query_params.get('month')
    year = int(year) if year else None
    month = int(month) if month else None

    return Response(compute_provincial_ranking(
        year=year,
        month=month,
        province_ids=province_ids,
    ))


@api_view(['GET'])
def provincial_performance_trends(request):
    """Month-by-month provincial metrics for trend charts / Power BI."""
    profile = get_staff_profile(request.user)
    province_ids = None
    if profile and profile.staff_type == 'provincial' and profile.province_id:
        province_ids = [profile.province_id]

    months = request.query_params.get('months', 12)
    try:
        months = int(months)
    except (TypeError, ValueError):
        months = 12

    return Response({
        'months': months,
        'trends': compute_monthly_trends(months=months, province_ids=province_ids),
    })


@api_view(['GET'])
def powerbi_provincial_performance(request):
    """
  Flat JSON dataset for Microsoft Power BI (Get Data → Web).

  URL: /api/reports/powerbi/provincial-performance/?year=2026&month=6
  """
    year = request.query_params.get('year')
    month = request.query_params.get('month')
    year = int(year) if year else None
    month = int(month) if month else None

    return Response(build_powerbi_dataset(year=year, month=month))
