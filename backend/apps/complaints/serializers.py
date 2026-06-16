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

    class Meta:
        model = PublicComplaint
        fields = '__all__'


class IllegalDumpingSerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)

    class Meta:
        model = IllegalDumping
        fields = '__all__'


class EnforcementActionSerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)

    class Meta:
        model = EnforcementAction
        fields = '__all__'


class InspectionSerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)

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

    class Meta:
        model = NoticePenalty
        fields = '__all__'
