from datetime import date

from rest_framework import viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.administration.scoping import ProvinceScopedQuerysetMixin
from apps.geography.models import Province, Ward

from .models import (
    ComplianceMonitoring,
    EnforcementAction,
    IllegalDumping,
    Inspection,
    NoticePenalty,
    PublicComplaint,
)
from .serializers import (
    ComplianceMonitoringSerializer,
    EnforcementActionSerializer,
    IllegalDumpingSerializer,
    InspectionSerializer,
    NoticePenaltySerializer,
    PublicComplaintSerializer,
)


class PublicComplaintViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = PublicComplaint.objects.select_related('province', 'ward').all()
    serializer_class = PublicComplaintSerializer
    filterset_fields = ['province', 'complaint_type', 'status']


@api_view(['POST'])
@permission_classes([AllowAny])
def public_complaint_submit(request):
    """
    Public endpoint for submitting complaints without staff login.

    Creates a PublicComplaint with status 'received' scoped to the selected province.
    """
    data = request.data or {}

    province_code = (data.get('province_code') or '').strip().upper()
    if not province_code:
        return Response({'detail': 'province_code is required.'}, status=400)

    province = Province.objects.filter(code__iexact=province_code).first()
    if not province:
        return Response({'detail': f'Unknown province_code: {province_code}'}, status=400)

    ward_id = data.get('ward') or data.get('ward_id')
    ward = None
    if ward_id:
        ward = Ward.objects.filter(id=ward_id, province=province).first()
        if ward is None:
            return Response({'detail': 'Ward does not belong to the selected province.'}, status=400)

    description = (data.get('description') or '').strip()
    if not description:
        return Response({'detail': 'description is required.'}, status=400)

    reported_date = data.get('reported_date')
    if not reported_date:
        return Response({'detail': 'reported_date is required.'}, status=400)

    payload = {
        'province': province.id,
        'ward': ward.id if ward else None,
        'complainant_name': data.get('complainant_name', '').strip(),
        'complaint_type': data.get('complaint_type') or 'other',
        'description': description,
        'reported_date': reported_date,
        'status': 'received',
    }

    serializer = PublicComplaintSerializer(data=payload)
    serializer.is_valid(raise_exception=True)
    obj = serializer.save()
    return Response(PublicComplaintSerializer(obj).data, status=201)


class IllegalDumpingViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = IllegalDumping.objects.select_related('province', 'gis_location').all()
    serializer_class = IllegalDumpingSerializer
    filterset_fields = ['province', 'status']


class EnforcementActionViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = EnforcementAction.objects.select_related('province', 'complaint').all()
    serializer_class = EnforcementActionSerializer
    filterset_fields = ['province', 'action_type']


class InspectionViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = Inspection.objects.select_related('province').all()
    serializer_class = InspectionSerializer
    filterset_fields = ['province', 'compliance_status']


class ComplianceMonitoringViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = ComplianceMonitoring.objects.select_related('province').all()
    serializer_class = ComplianceMonitoringSerializer
    filterset_fields = ['province']


class NoticePenaltyViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = NoticePenalty.objects.select_related('province', 'enforcement_action').all()
    serializer_class = NoticePenaltySerializer
    filterset_fields = ['province', 'notice_type', 'status']
