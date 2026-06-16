from rest_framework import viewsets

from apps.administration.scoping import ProvinceScopedQuerysetMixin

from .models import CollectionRoute, GISLocation, Province, Ward
from .serializers import (
    CollectionRouteSerializer,
    GISLocationSerializer,
    ProvinceDetailSerializer,
    ProvinceSerializer,
    WardSerializer,
)


class ProvinceViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = Province.objects.all()
    serializer_class = ProvinceSerializer

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ProvinceDetailSerializer
        return ProvinceSerializer


class WardViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = Ward.objects.select_related('province').all()
    serializer_class = WardSerializer
    filterset_fields = ['province']

    def get_queryset(self):
        qs = super().get_queryset()
        province_id = self.request.query_params.get('province')
        if province_id:
            qs = qs.filter(province_id=province_id)
        return qs


class GISLocationViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = GISLocation.objects.select_related('province', 'ward').all()
    serializer_class = GISLocationSerializer
    filterset_fields = ['province', 'ward', 'location_type', 'risk_level']

    def get_queryset(self):
        qs = super().get_queryset()
        params = self.request.query_params
        if location_type := params.get('location_type'):
            qs = qs.filter(location_type=location_type)
        if risk_level := params.get('risk_level'):
            qs = qs.filter(risk_level=risk_level)
        if ward_id := params.get('ward'):
            qs = qs.filter(ward_id=ward_id)
        if province_id := params.get('province'):
            qs = qs.filter(province_id=province_id)
        return qs


class CollectionRouteViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = CollectionRoute.objects.select_related('province').all()
    serializer_class = CollectionRouteSerializer
    filterset_fields = ['province', 'is_active']
