from rest_framework import viewsets

from apps.administration.scoping import ProvinceScopedQuerysetMixin

from .models import (
    AwarenessEducation,
    CompostingActivity,
    EnforcementActivity,
    MonitoringActivity,
    RecyclingActivity,
    WasteCharacterization,
    WasteCollection,
    WasteComposition,
    WasteDisposal,
)
from .serializers import (
    AwarenessEducationSerializer,
    CompostingActivitySerializer,
    EnforcementActivitySerializer,
    MonitoringActivitySerializer,
    RecyclingActivitySerializer,
    WasteCharacterizationSerializer,
    WasteCollectionSerializer,
    WasteCompositionSerializer,
    WasteDisposalSerializer,
)


class WasteCollectionViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = WasteCollection.objects.select_related('province', 'category').all()
    serializer_class = WasteCollectionSerializer
    filterset_fields = ['province', 'category']


class WasteDisposalViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = WasteDisposal.objects.select_related('province', 'category').all()
    serializer_class = WasteDisposalSerializer
    filterset_fields = ['province', 'category', 'disposal_method']


class RecyclingActivityViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = RecyclingActivity.objects.select_related('province', 'category').all()
    serializer_class = RecyclingActivitySerializer
    filterset_fields = ['province', 'category']


class WasteCompositionViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = WasteComposition.objects.select_related('province', 'category').all()
    serializer_class = WasteCompositionSerializer
    filterset_fields = ['province', 'category']


class AwarenessEducationViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = AwarenessEducation.objects.select_related('province').all()
    serializer_class = AwarenessEducationSerializer
    filterset_fields = ['province']


class CompostingActivityViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = CompostingActivity.objects.select_related('province', 'category').all()
    serializer_class = CompostingActivitySerializer
    filterset_fields = ['province', 'category']


class WasteCharacterizationViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = WasteCharacterization.objects.select_related('province', 'category').all()
    serializer_class = WasteCharacterizationSerializer
    filterset_fields = ['province', 'category']


class MonitoringActivityViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = MonitoringActivity.objects.select_related('province').all()
    serializer_class = MonitoringActivitySerializer
    filterset_fields = ['province', 'monitoring_type']


class EnforcementActivityViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = EnforcementActivity.objects.select_related('province').all()
    serializer_class = EnforcementActivitySerializer
    filterset_fields = ['province']
