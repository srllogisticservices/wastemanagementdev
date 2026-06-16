from rest_framework import viewsets

from .models import WasteCategory, WasteSubCategory
from .serializers import WasteCategorySerializer, WasteSubCategorySerializer


class WasteCategoryViewSet(viewsets.ModelViewSet):
    queryset = WasteCategory.objects.prefetch_related('subcategories').all()
    serializer_class = WasteCategorySerializer


class WasteSubCategoryViewSet(viewsets.ModelViewSet):
    queryset = WasteSubCategory.objects.select_related('category').all()
    serializer_class = WasteSubCategorySerializer
    filterset_fields = ['category']
