from rest_framework import serializers

from .models import WasteCategory, WasteSubCategory


class WasteSubCategorySerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = WasteSubCategory
        fields = '__all__'


class WasteCategorySerializer(serializers.ModelSerializer):
    subcategories = WasteSubCategorySerializer(many=True, read_only=True)

    class Meta:
        model = WasteCategory
        fields = '__all__'
