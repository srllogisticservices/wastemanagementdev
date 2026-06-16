from rest_framework import viewsets

from apps.administration.scoping import ProvinceScopedQuerysetMixin

from .models import AwarenessProgram, CollectionProgram, ProvincialWasteProgram, RecyclingProgram
from .serializers import (
    AwarenessProgramSerializer,
    CollectionProgramSerializer,
    ProvincialWasteProgramSerializer,
    RecyclingProgramSerializer,
)


class ProvincialWasteProgramViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = ProvincialWasteProgram.objects.select_related('province').all()
    serializer_class = ProvincialWasteProgramSerializer
    filterset_fields = ['province', 'status']


class AwarenessProgramViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = AwarenessProgram.objects.select_related('province', 'waste_program').all()
    serializer_class = AwarenessProgramSerializer
    filterset_fields = ['province', 'waste_program', 'status']


class CollectionProgramViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = CollectionProgram.objects.select_related('province', 'waste_program').all()
    serializer_class = CollectionProgramSerializer
    filterset_fields = ['province', 'waste_program', 'status']


class RecyclingProgramViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = RecyclingProgram.objects.select_related('province', 'waste_program').all()
    serializer_class = RecyclingProgramSerializer
    filterset_fields = ['province', 'waste_program', 'status']
