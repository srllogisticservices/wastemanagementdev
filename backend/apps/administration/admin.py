from django.contrib import admin

from .models import (
    BackupRecord,
    DataImportExport,
    PortalPermission,
    PortalRole,
    StaffProfile,
    SystemSetting,
)


@admin.register(PortalPermission)
class PortalPermissionAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'module')
    list_filter = ('module',)
    search_fields = ('code', 'name')


@admin.register(PortalRole)
class PortalRoleAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'is_staff_only')
    filter_horizontal = ('permissions',)
    search_fields = ('name', 'code')


@admin.register(StaffProfile)
class StaffProfileAdmin(admin.ModelAdmin):
    list_display = ('employee_id', 'user', 'province', 'job_title', 'staff_type', 'is_active')
    list_filter = ('staff_type', 'province', 'is_active')
    filter_horizontal = ('roles',)
    search_fields = ('employee_id', 'user__username', 'job_title')


@admin.register(SystemSetting)
class SystemSettingAdmin(admin.ModelAdmin):
    list_display = ('key', 'value', 'updated_at')
    search_fields = ('key',)


@admin.register(DataImportExport)
class DataImportExportAdmin(admin.ModelAdmin):
    list_display = ('operation_type', 'data_module', 'status', 'records_count', 'created_at')
    list_filter = ('operation_type', 'status')


@admin.register(BackupRecord)
class BackupRecordAdmin(admin.ModelAdmin):
    list_display = ('backup_name', 'backup_type', 'status', 'created_at')
    list_filter = ('backup_type', 'status')
