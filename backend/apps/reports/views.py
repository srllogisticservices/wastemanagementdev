from rest_framework import viewsets

from apps.administration.scoping import ProvinceScopedQuerysetMixin

from .models import DashboardAnalytics, MonitoringReport, NationalReports, ProvincialReports
from .serializers import (
    DashboardAnalyticsSerializer,
    MonitoringReportSerializer,
    NationalReportsSerializer,
    ProvincialReportsSerializer,
)


class ProvincialReportsViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = ProvincialReports.objects.select_related('province').all()
    serializer_class = ProvincialReportsSerializer
    filterset_fields = ['province', 'report_type']


class NationalReportsViewSet(viewsets.ModelViewSet):
    queryset = NationalReports.objects.all()
    serializer_class = NationalReportsSerializer
    filterset_fields = ['report_type']


class DashboardAnalyticsViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = DashboardAnalytics.objects.select_related('province', 'category').all()
    serializer_class = DashboardAnalyticsSerializer
    filterset_fields = ['province', 'category', 'metric_name']


class MonitoringReportViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = MonitoringReport.objects.select_related('province').all()
    serializer_class = MonitoringReportSerializer
    filterset_fields = ['province', 'report_category']
