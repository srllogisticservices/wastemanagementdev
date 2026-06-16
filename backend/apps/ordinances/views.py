from rest_framework import viewsets

from apps.administration.scoping import ProvinceScopedQuerysetMixin

from .models import ProvincialActionPlan, ProvincialOrdinance, ProvincialStrategy
from .serializers import (
    ProvincialActionPlanSerializer,
    ProvincialOrdinanceSerializer,
    ProvincialStrategySerializer,
)


class ProvincialOrdinanceViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = ProvincialOrdinance.objects.select_related('province').all()
    serializer_class = ProvincialOrdinanceSerializer
    filterset_fields = ['province', 'status']


class ProvincialStrategyViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = ProvincialStrategy.objects.select_related('province').all()
    serializer_class = ProvincialStrategySerializer
    filterset_fields = ['province', 'status']


class ProvincialActionPlanViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = ProvincialActionPlan.objects.select_related('province', 'strategy').all()
    serializer_class = ProvincialActionPlanSerializer
    filterset_fields = ['province', 'strategy', 'status']
