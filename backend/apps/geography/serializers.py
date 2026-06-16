from rest_framework import serializers

from .models import CollectionRoute, GISLocation, Province, Ward


class ProvinceSerializer(serializers.ModelSerializer):
    ward_count = serializers.SerializerMethodField()

    class Meta:
        model = Province
        fields = '__all__'

    def get_ward_count(self, obj):
        return obj.wards.count()


class ProvinceDetailSerializer(ProvinceSerializer):
    """Province with nested provincial data summary."""

    ordinances_count = serializers.SerializerMethodField()
    programs_count = serializers.SerializerMethodField()
    facilities_count = serializers.SerializerMethodField()

    class Meta(ProvinceSerializer.Meta):
        fields = [
            'id', 'name', 'code', 'description', 'is_active',
            'created_at', 'updated_at', 'ward_count',
            'ordinances_count', 'programs_count', 'facilities_count',
        ]

    def get_ordinances_count(self, obj):
        return obj.ordinances.count()

    def get_programs_count(self, obj):
        return obj.waste_programs.count()

    def get_facilities_count(self, obj):
        return obj.facilities.count()


class WardSerializer(serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)

    class Meta:
        model = Ward
        fields = '__all__'


class GISLocationSerializer(serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    ward_name = serializers.CharField(source='ward.name', read_only=True, allow_null=True)
    location_type_display = serializers.CharField(source='get_location_type_display', read_only=True)

    class Meta:
        model = GISLocation
        fields = '__all__'


class CollectionRouteSerializer(serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)

    class Meta:
        model = CollectionRoute
        fields = '__all__'
