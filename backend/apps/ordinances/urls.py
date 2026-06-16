from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    ProvincialActionPlanViewSet,
    ProvincialOrdinanceViewSet,
    ProvincialStrategyViewSet,
)

router = DefaultRouter()
router.register('ordinances', ProvincialOrdinanceViewSet)
router.register('strategies', ProvincialStrategyViewSet)
router.register('action-plans', ProvincialActionPlanViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
