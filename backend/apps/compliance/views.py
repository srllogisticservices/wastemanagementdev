from rest_framework import viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from apps.administration.scoping import ProvinceScopedQuerysetMixin

from .models import (
    ChemicalInventory,
    ChemicalManagementRecord,
    ComplaintRegistryEntry,
    ComplianceReport,
    IllegalWasteTradeRecord,
    InternationalFrameworkReport,
    PlasticBanPermit,
    PlasticInventory,
    PollutionAbatementNotice,
    RegulatoryApplication,
    StopWorkNotice,
    TransboundaryMovement,
    WasteDischargeLicence,
    WasteSurvey,
)
from .permissions import CanManageCompliance
from .serializers import (
    ChemicalInventorySerializer,
    ChemicalManagementRecordSerializer,
    ComplaintRegistryEntrySerializer,
    ComplianceReportSerializer,
    IllegalWasteTradeRecordSerializer,
    InternationalFrameworkReportSerializer,
    PlasticBanPermitSerializer,
    PlasticInventorySerializer,
    PollutionAbatementNoticeSerializer,
    RegulatoryApplicationSerializer,
    StopWorkNoticeSerializer,
    TransboundaryMovementSerializer,
    WasteDischargeLicenceSerializer,
    WasteSurveySerializer,
)


class ComplianceRecordViewSet(viewsets.ModelViewSet):
    """Compliance API with document upload support."""

    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_permissions(self):
        if self.request.method in ('GET', 'HEAD', 'OPTIONS'):
            return []
        return [CanManageCompliance()]


class ProvinceComplianceViewSet(ProvinceScopedQuerysetMixin, ComplianceRecordViewSet):
    pass


class WasteDischargeLicenceViewSet(ProvinceComplianceViewSet):
    queryset = WasteDischargeLicence.objects.select_related('province').all()
    serializer_class = WasteDischargeLicenceSerializer
    filterset_fields = ['province', 'status']


class PollutionAbatementNoticeViewSet(ProvinceComplianceViewSet):
    queryset = PollutionAbatementNotice.objects.select_related('province').all()
    serializer_class = PollutionAbatementNoticeSerializer
    filterset_fields = ['province', 'status']


class StopWorkNoticeViewSet(ProvinceComplianceViewSet):
    queryset = StopWorkNotice.objects.select_related('province').all()
    serializer_class = StopWorkNoticeSerializer
    filterset_fields = ['province', 'status']


class RegulatoryApplicationViewSet(ProvinceComplianceViewSet):
    queryset = RegulatoryApplication.objects.select_related('province').all()
    serializer_class = RegulatoryApplicationSerializer
    filterset_fields = ['province', 'application_type', 'status']


class ComplianceReportViewSet(ProvinceComplianceViewSet):
    queryset = ComplianceReport.objects.select_related('province').all()
    serializer_class = ComplianceReportSerializer
    filterset_fields = ['province', 'report_type', 'status']


class PlasticBanPermitViewSet(ProvinceComplianceViewSet):
    queryset = PlasticBanPermit.objects.select_related('province').all()
    serializer_class = PlasticBanPermitSerializer
    filterset_fields = ['province', 'status']


class ComplaintRegistryEntryViewSet(ProvinceComplianceViewSet):
    queryset = ComplaintRegistryEntry.objects.select_related('province', 'complaint').all()
    serializer_class = ComplaintRegistryEntrySerializer
    filterset_fields = ['province', 'status']


class ChemicalManagementRecordViewSet(ProvinceComplianceViewSet):
    queryset = ChemicalManagementRecord.objects.select_related('province').all()
    serializer_class = ChemicalManagementRecordSerializer
    filterset_fields = ['province', 'status']


class InternationalFrameworkReportViewSet(ComplianceRecordViewSet):
    queryset = InternationalFrameworkReport.objects.all()
    serializer_class = InternationalFrameworkReportSerializer
    filterset_fields = ['framework', 'report_year', 'status']


class TransboundaryMovementViewSet(ComplianceRecordViewSet):
    queryset = TransboundaryMovement.objects.all()
    serializer_class = TransboundaryMovementSerializer
    filterset_fields = ['movement_type', 'status']


class IllegalWasteTradeRecordViewSet(ComplianceRecordViewSet):
    queryset = IllegalWasteTradeRecord.objects.all()
    serializer_class = IllegalWasteTradeRecordSerializer
    filterset_fields = ['status']


class WasteSurveyViewSet(ProvinceComplianceViewSet):
    queryset = WasteSurvey.objects.select_related('province', 'ward').all()
    serializer_class = WasteSurveySerializer
    filterset_fields = ['province', 'survey_type', 'status']


class ChemicalInventoryViewSet(ProvinceComplianceViewSet):
    queryset = ChemicalInventory.objects.select_related('province').all()
    serializer_class = ChemicalInventorySerializer
    filterset_fields = ['province', 'status']


class PlasticInventoryViewSet(ProvinceComplianceViewSet):
    queryset = PlasticInventory.objects.select_related('province').all()
    serializer_class = PlasticInventorySerializer
    filterset_fields = ['province', 'ban_status', 'status']
