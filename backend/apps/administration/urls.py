from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .portal_views import portal_structure
from .views import (
    BackupRecordViewSet,
    DataImportExportViewSet,
    PortalPermissionViewSet,
    PortalRoleViewSet,
    StaffProfileViewSet,
    SystemSettingViewSet,
)

router = DefaultRouter()
router.register('settings', SystemSettingViewSet)
router.register('import-export', DataImportExportViewSet)
router.register('backups', BackupRecordViewSet)
router.register('staff', StaffProfileViewSet)
router.register('portal-roles', PortalRoleViewSet)
router.register('permissions', PortalPermissionViewSet)

urlpatterns = [
    path('portal-structure/', portal_structure, name='portal-structure'),
    path('', include(router.urls)),
]
