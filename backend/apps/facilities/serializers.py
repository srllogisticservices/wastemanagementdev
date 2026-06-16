from rest_framework import serializers

from apps.reporting_dates import ReportingDateSerializerMixin

from .models import WasteFacility


class WasteFacilitySerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    ward_name = serializers.CharField(source='ward.name', read_only=True, allow_null=True)
    facility_type_display = serializers.CharField(source='get_facility_type_display', read_only=True)

    class Meta:
        model = WasteFacility
        fields = '__all__'
