from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    ComplianceMonitoringViewSet,
    EnforcementActionViewSet,
    IllegalDumpingViewSet,
    InspectionViewSet,
    NoticePenaltyViewSet,
    PublicComplaintViewSet,
    public_complaint_submit,
)

router = DefaultRouter()
router.register('complaints', PublicComplaintViewSet)
router.register('illegal-dumping', IllegalDumpingViewSet)
router.register('enforcement', EnforcementActionViewSet)
router.register('inspections', InspectionViewSet)
router.register('compliance', ComplianceMonitoringViewSet)
router.register('notices-penalties', NoticePenaltyViewSet)

urlpatterns = [
    path('public-submit/', public_complaint_submit, name='public-complaint-submit'),
    path('', include(router.urls)),
]
