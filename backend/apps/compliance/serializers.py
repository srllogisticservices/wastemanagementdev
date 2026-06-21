from rest_framework import serializers

from apps.reporting_dates import ReportingDateSerializerMixin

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


class ComplianceDocumentSerializerMixin:
    scan_file_url = serializers.SerializerMethodField()

    def get_scan_file_url(self, obj):
        if not obj.scan_file:
            return None
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(obj.scan_file.url)
        return obj.scan_file.url


class ProvinceNameMixin(ComplianceDocumentSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)


class WasteDischargeLicenceSerializer(ReportingDateSerializerMixin, ProvinceNameMixin):
    class Meta:
        model = WasteDischargeLicence
        fields = '__all__'


class PollutionAbatementNoticeSerializer(ReportingDateSerializerMixin, ProvinceNameMixin):
    class Meta:
        model = PollutionAbatementNotice
        fields = '__all__'


class StopWorkNoticeSerializer(ReportingDateSerializerMixin, ProvinceNameMixin):
    class Meta:
        model = StopWorkNotice
        fields = '__all__'


class RegulatoryApplicationSerializer(ReportingDateSerializerMixin, ProvinceNameMixin):
    application_type_display = serializers.CharField(
        source='get_application_type_display', read_only=True,
    )

    class Meta:
        model = RegulatoryApplication
        fields = '__all__'


class ComplianceReportSerializer(ReportingDateSerializerMixin, ProvinceNameMixin):
    report_type_display = serializers.CharField(source='get_report_type_display', read_only=True)

    class Meta:
        model = ComplianceReport
        fields = '__all__'


class PlasticBanPermitSerializer(ReportingDateSerializerMixin, ProvinceNameMixin):
    class Meta:
        model = PlasticBanPermit
        fields = '__all__'


class ComplaintRegistryEntrySerializer(ReportingDateSerializerMixin, ProvinceNameMixin):
    class Meta:
        model = ComplaintRegistryEntry
        fields = '__all__'


class ChemicalManagementRecordSerializer(ReportingDateSerializerMixin, ProvinceNameMixin):
    class Meta:
        model = ChemicalManagementRecord
        fields = '__all__'


class InternationalFrameworkReportSerializer(ReportingDateSerializerMixin, ComplianceDocumentSerializerMixin, serializers.ModelSerializer):
    framework_display = serializers.CharField(source='get_framework_display', read_only=True)

    class Meta:
        model = InternationalFrameworkReport
        fields = '__all__'


class TransboundaryMovementSerializer(ReportingDateSerializerMixin, ComplianceDocumentSerializerMixin, serializers.ModelSerializer):
    movement_type_display = serializers.CharField(source='get_movement_type_display', read_only=True)

    class Meta:
        model = TransboundaryMovement
        fields = '__all__'


class IllegalWasteTradeRecordSerializer(ReportingDateSerializerMixin, ComplianceDocumentSerializerMixin, serializers.ModelSerializer):
    class Meta:
        model = IllegalWasteTradeRecord
        fields = '__all__'


class WasteSurveySerializer(ReportingDateSerializerMixin, ProvinceNameMixin):
    survey_type_display = serializers.CharField(source='get_survey_type_display', read_only=True)

    class Meta:
        model = WasteSurvey
        fields = '__all__'


class ChemicalInventorySerializer(ReportingDateSerializerMixin, ProvinceNameMixin):
    class Meta:
        model = ChemicalInventory
        fields = '__all__'


class PlasticInventorySerializer(ReportingDateSerializerMixin, ProvinceNameMixin):
    class Meta:
        model = PlasticInventory
        fields = '__all__'
