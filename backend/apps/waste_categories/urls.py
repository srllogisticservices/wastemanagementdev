from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import WasteCategoryViewSet, WasteSubCategoryViewSet

router = DefaultRouter()
router.register('categories', WasteCategoryViewSet)
router.register('subcategories', WasteSubCategoryViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
