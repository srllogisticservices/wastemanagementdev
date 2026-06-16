from rest_framework import viewsets

from apps.administration.scoping import ProvinceScopedQuerysetMixin

from .models import WasteFacility
from .serializers import WasteFacilitySerializer


class WasteFacilityViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = WasteFacility.objects.select_related('province', 'ward', 'gis_location').all()
    serializer_class = WasteFacilitySerializer
    filterset_fields = ['province', 'facility_type', 'status']
