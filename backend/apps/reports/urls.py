from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .serializers import (
    dashboard_summary,
    powerbi_provincial_performance,
    provincial_performance_ranking,
    provincial_performance_trends,
)
from .views import (
    DashboardAnalyticsViewSet,
    MonitoringReportViewSet,
    NationalReportsViewSet,
    ProvincialReportsViewSet,
)

router = DefaultRouter()
router.register('provincial', ProvincialReportsViewSet)
router.register('national', NationalReportsViewSet)
router.register('analytics', DashboardAnalyticsViewSet)
router.register('monitoring', MonitoringReportViewSet)

urlpatterns = [
    path('dashboard/', dashboard_summary, name='dashboard-summary'),
    path('provincial-performance/', provincial_performance_ranking, name='provincial-performance'),
    path('provincial-performance/trends/', provincial_performance_trends, name='provincial-performance-trends'),
    path('powerbi/provincial-performance/', powerbi_provincial_performance, name='powerbi-provincial-performance'),
    path('', include(router.urls)),
]
