from rest_framework import serializers

from apps.reporting_dates import ReportingDateSerializerMixin

from .models import (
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


class WasteCollectionSerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = WasteCollection
        fields = '__all__'


class WasteDisposalSerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = WasteDisposal
        fields = '__all__'


class RecyclingActivitySerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = RecyclingActivity
        fields = '__all__'


class WasteCompositionSerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = WasteComposition
        fields = '__all__'


class AwarenessEducationSerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)

    class Meta:
        model = AwarenessEducation
        fields = '__all__'


class CompostingActivitySerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = CompostingActivity
        fields = '__all__'


class WasteCharacterizationSerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = WasteCharacterization
        fields = '__all__'


class MonitoringActivitySerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)

    class Meta:
        model = MonitoringActivity
        fields = '__all__'


class EnforcementActivitySerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)

    class Meta:
        model = EnforcementActivity
        fields = '__all__'
