from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AwarenessProgramViewSet,
    CollectionProgramViewSet,
    ProvincialWasteProgramViewSet,
    RecyclingProgramViewSet,
)

router = DefaultRouter()
router.register('waste-programs', ProvincialWasteProgramViewSet)
router.register('awareness', AwarenessProgramViewSet)
router.register('collection', CollectionProgramViewSet)
router.register('recycling', RecyclingProgramViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
