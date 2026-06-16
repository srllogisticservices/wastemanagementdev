from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import CollectionRouteViewSet, GISLocationViewSet, ProvinceViewSet, WardViewSet

router = DefaultRouter()
router.register('provinces', ProvinceViewSet)
router.register('wards', WardViewSet)
router.register('gis-locations', GISLocationViewSet)
router.register('collection-routes', CollectionRouteViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
