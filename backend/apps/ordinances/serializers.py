from rest_framework import serializers

from .models import ProvincialActionPlan, ProvincialOrdinance, ProvincialStrategy


class ProvincialOrdinanceSerializer(serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)

    class Meta:
        model = ProvincialOrdinance
        fields = '__all__'


class ProvincialStrategySerializer(serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)

    class Meta:
        model = ProvincialStrategy
        fields = '__all__'


class ProvincialActionPlanSerializer(serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    strategy_title = serializers.CharField(source='strategy.title', read_only=True, allow_null=True)

    class Meta:
        model = ProvincialActionPlan
        fields = '__all__'
