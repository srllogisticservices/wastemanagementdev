from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import WasteFacilityViewSet

router = DefaultRouter()
router.register('facilities', WasteFacilityViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
