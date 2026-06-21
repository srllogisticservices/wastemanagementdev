from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    ChemicalInventoryViewSet,
    ChemicalManagementRecordViewSet,
    ComplaintRegistryEntryViewSet,
    ComplianceReportViewSet,
    IllegalWasteTradeRecordViewSet,
    InternationalFrameworkReportViewSet,
    PlasticBanPermitViewSet,
    PlasticInventoryViewSet,
    PollutionAbatementNoticeViewSet,
    RegulatoryApplicationViewSet,
    StopWorkNoticeViewSet,
    TransboundaryMovementViewSet,
    WasteDischargeLicenceViewSet,
    WasteSurveyViewSet,
)

router = DefaultRouter()
router.register('discharge-licences', WasteDischargeLicenceViewSet)
router.register('pollution-abatement-notices', PollutionAbatementNoticeViewSet)
router.register('stop-work-notices', StopWorkNoticeViewSet)
router.register('applications', RegulatoryApplicationViewSet)
router.register('reports', ComplianceReportViewSet)
router.register('plastic-ban-permits', PlasticBanPermitViewSet)
router.register('complaint-registry', ComplaintRegistryEntryViewSet)
router.register('chemical-management', ChemicalManagementRecordViewSet)
router.register('international-framework-reports', InternationalFrameworkReportViewSet)
router.register('transboundary-movements', TransboundaryMovementViewSet)
router.register('illegal-waste-trade', IllegalWasteTradeRecordViewSet)
router.register('waste-surveys', WasteSurveyViewSet)
router.register('chemical-inventory', ChemicalInventoryViewSet)
router.register('plastic-inventory', PlasticInventoryViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
