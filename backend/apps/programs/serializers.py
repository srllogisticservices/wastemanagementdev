from rest_framework import serializers

from .models import AwarenessProgram, CollectionProgram, ProvincialWasteProgram, RecyclingProgram


class ProvincialWasteProgramSerializer(serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)

    class Meta:
        model = ProvincialWasteProgram
        fields = '__all__'


class AwarenessProgramSerializer(serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    waste_program_name = serializers.CharField(source='waste_program.name', read_only=True, allow_null=True)

    class Meta:
        model = AwarenessProgram
        fields = '__all__'


class CollectionProgramSerializer(serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    waste_program_name = serializers.CharField(source='waste_program.name', read_only=True, allow_null=True)

    class Meta:
        model = CollectionProgram
        fields = '__all__'


class RecyclingProgramSerializer(serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True)
    waste_program_name = serializers.CharField(source='waste_program.name', read_only=True, allow_null=True)

    class Meta:
        model = RecyclingProgram
        fields = '__all__'
