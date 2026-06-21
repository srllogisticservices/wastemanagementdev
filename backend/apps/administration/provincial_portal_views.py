from django.db.models import Count
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.facilities.models import WasteFacility
from apps.facilities.serializers import WasteFacilitySerializer
from apps.geography.models import Province
from apps.geography.serializers import ProvinceSerializer
from apps.ordinances.models import ProvincialActionPlan, ProvincialOrdinance, ProvincialStrategy
from apps.ordinances.serializers import (
    ProvincialActionPlanSerializer,
    ProvincialOrdinanceSerializer,
    ProvincialStrategySerializer,
)
from apps.programs.models import AwarenessProgram, CollectionProgram, ProvincialWasteProgram, RecyclingProgram
from apps.programs.serializers import (
    AwarenessProgramSerializer,
    CollectionProgramSerializer,
    ProvincialWasteProgramSerializer,
    RecyclingProgramSerializer,
)
from apps.projects.models import Project
from apps.projects.serializers import ProjectSerializer
from apps.waste_activities.models import (
    AwarenessEducation,
    CompostingActivity,
    EnforcementActivity,
    MonitoringActivity,
    RecyclingActivity,
    WasteCharacterization,
    WasteCollection,
    WasteComposition,
    WasteDisposal,
)
from apps.waste_activities.serializers import (
    AwarenessEducationSerializer,
    CompostingActivitySerializer,
    EnforcementActivitySerializer,
    MonitoringActivitySerializer,
    RecyclingActivitySerializer,
    WasteCharacterizationSerializer,
    WasteCollectionSerializer,
    WasteCompositionSerializer,
    WasteDisposalSerializer,
)
from apps.waste_categories.models import WasteCategory
from apps.waste_categories.serializers import WasteCategorySerializer
from apps.administration.scoping import get_staff_profile, is_provincial_staff
from apps.administration.permissions import BasePermission, can_view_provincial_portal


class HasProvincialPortalPermission(BasePermission):
    def has_permission(self, request, view):
        return can_view_provincial_portal(request.user)


def _province_filter(model, province_id):
    return model.objects.filter(province_id=province_id)


def _all_programs_queryset(model):
    """Programs & planning — visible nationwide in the provincial portal (read-only for provincial staff)."""
    return model.objects.select_related('province').all()


def _all_portal_projects():
    """All national and provincial projects — read-only in provincial portal for provincial staff."""
    return Project.objects.select_related('province').annotate(
        comment_count=Count('status_comments'),
    ).order_by('-start_date')


@api_view(['GET'])
@permission_classes([IsAuthenticated, HasProvincialPortalPermission])
def provincial_portal(request):
    """
    Provincial portal — province-scoped activities & facilities;
    programs and projects are shown nationwide (read-only for provincial staff).
    National staff see all records when browsing any provincial portal.
    """
    profile = get_staff_profile(request.user)
    if not profile or not profile.is_active:
        return Response({'detail': 'Staff access required.'}, status=403)

    if profile.staff_type == 'provincial':
        if not profile.province_id:
            return Response({'detail': 'No province assigned to this staff profile.'}, status=403)
        province = profile.province
    elif profile.staff_type == 'national' or request.user.is_superuser:
        province_id = request.query_params.get('province')
        if not province_id:
            return Response(
                {'detail': 'National staff must specify ?province=<id> to view a provincial portal.'},
                status=400,
            )
        province = Province.objects.filter(pk=province_id).first()
        if not province:
            return Response({'detail': 'Province not found.'}, status=404)
    else:
        return Response({'detail': 'Provincial portal not available.'}, status=403)

    pid = province.id
    pf = lambda model: _province_filter(model, pid)
    provincial_viewer = is_provincial_staff(request.user)

    portal_projects = _all_portal_projects()

    return Response({
        'province': ProvinceSerializer(province).data,
        'access_scope': 'provincial' if provincial_viewer else 'national',
        'data_scope': {
            'activities': 'own_province',
            'facilities': 'own_province',
            'programs': 'all_provinces_read_only' if provincial_viewer else 'all_provinces',
            'projects': 'all_provinces_read_only' if provincial_viewer else 'all_provinces',
        },
        'read_only_sections': ['programs_planning', 'projects'] if provincial_viewer else [],
        'programs_planning': {
            'ordinances': ProvincialOrdinanceSerializer(
                _all_programs_queryset(ProvincialOrdinance), many=True,
            ).data,
            'strategies': ProvincialStrategySerializer(
                _all_programs_queryset(ProvincialStrategy), many=True,
            ).data,
            'action_plans': ProvincialActionPlanSerializer(
                _all_programs_queryset(ProvincialActionPlan), many=True,
            ).data,
            'waste_programs': ProvincialWasteProgramSerializer(
                _all_programs_queryset(ProvincialWasteProgram), many=True,
            ).data,
            'awareness_programs': AwarenessProgramSerializer(
                _all_programs_queryset(AwarenessProgram), many=True,
            ).data,
            'collection_programs': CollectionProgramSerializer(
                _all_programs_queryset(CollectionProgram), many=True,
            ).data,
            'recycling_programs': RecyclingProgramSerializer(
                _all_programs_queryset(RecyclingProgram), many=True,
            ).data,
            'projects': ProjectSerializer(
                portal_projects,
                many=True,
                context={'request': request},
            ).data,
        },
        'waste_categories': WasteCategorySerializer(
            WasteCategory.objects.prefetch_related('subcategories').filter(is_active=True),
            many=True,
        ).data,
        'waste_activities': {
            'collections': WasteCollectionSerializer(pf(WasteCollection), many=True).data,
            'disposals': WasteDisposalSerializer(pf(WasteDisposal), many=True).data,
            'recycling': RecyclingActivitySerializer(pf(RecyclingActivity), many=True).data,
            'composting': CompostingActivitySerializer(pf(CompostingActivity), many=True).data,
            'characterization': WasteCharacterizationSerializer(pf(WasteCharacterization), many=True).data,
            'composition': WasteCompositionSerializer(pf(WasteComposition), many=True).data,
            'awareness_education': AwarenessEducationSerializer(pf(AwarenessEducation), many=True).data,
            'monitoring': MonitoringActivitySerializer(pf(MonitoringActivity), many=True).data,
            'enforcement': EnforcementActivitySerializer(pf(EnforcementActivity), many=True).data,
        },
        'facilities': WasteFacilitySerializer(pf(WasteFacility), many=True).data,
        # Flat keys kept for backward compatibility
        'ordinances': ProvincialOrdinanceSerializer(
            _all_programs_queryset(ProvincialOrdinance), many=True,
        ).data,
        'strategies': ProvincialStrategySerializer(
            _all_programs_queryset(ProvincialStrategy), many=True,
        ).data,
        'action_plans': ProvincialActionPlanSerializer(
            _all_programs_queryset(ProvincialActionPlan), many=True,
        ).data,
        'waste_programs': ProvincialWasteProgramSerializer(
            _all_programs_queryset(ProvincialWasteProgram), many=True,
        ).data,
        'awareness_programs': AwarenessProgramSerializer(
            _all_programs_queryset(AwarenessProgram), many=True,
        ).data,
        'collection_programs': CollectionProgramSerializer(
            _all_programs_queryset(CollectionProgram), many=True,
        ).data,
        'recycling_programs': RecyclingProgramSerializer(
            _all_programs_queryset(RecyclingProgram), many=True,
        ).data,
        'projects': ProjectSerializer(
            portal_projects,
            many=True,
            context={'request': request},
        ).data,
    })
