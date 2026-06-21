from rest_framework import serializers

from apps.reporting_dates import ReportingDateSerializerMixin

from .models import (
    ComplianceMonitoring,
    EnforcementAction,
    IllegalDumping,
    Inspection,
    NoticePenalty,
    PublicComplaint,
)


class PublicComplaintSerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    ward_name = serializers.CharField(source='ward.name', read_only=True, allow_null=True)
    complaint_type_display = serializers.CharField(source='get_complaint_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = PublicComplaint
        fields = '__all__'


class IllegalDumpingSerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = IllegalDumping
        fields = '__all__'


class EnforcementActionSerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    action_type_display = serializers.CharField(source='get_action_type_display', read_only=True)

    class Meta:
        model = EnforcementAction
        fields = '__all__'


class InspectionSerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    inspection_type_display = serializers.CharField(source='get_inspection_type_display', read_only=True)
    compliance_status_display = serializers.CharField(
        source='get_compliance_status_display', read_only=True,
    )

    class Meta:
        model = Inspection
        fields = '__all__'


class ComplianceMonitoringSerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)

    class Meta:
        model = ComplianceMonitoring
        fields = '__all__'


class NoticePenaltySerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    notice_type_display = serializers.CharField(source='get_notice_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = NoticePenalty
        fields = '__all__'
