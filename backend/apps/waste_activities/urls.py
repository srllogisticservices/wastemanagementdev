from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AwarenessEducationViewSet,
    CompostingActivityViewSet,
    EnforcementActivityViewSet,
    MonitoringActivityViewSet,
    RecyclingActivityViewSet,
    WasteCharacterizationViewSet,
    WasteCollectionViewSet,
    WasteCompositionViewSet,
    WasteDisposalViewSet,
)

router = DefaultRouter()
router.register('collections', WasteCollectionViewSet)
router.register('disposals', WasteDisposalViewSet)
router.register('recycling', RecyclingActivityViewSet)
router.register('composting', CompostingActivityViewSet)
router.register('characterization', WasteCharacterizationViewSet)
router.register('composition', WasteCompositionViewSet)
router.register('awareness-education', AwarenessEducationViewSet)
router.register('monitoring', MonitoringActivityViewSet)
router.register('enforcement', EnforcementActivityViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
