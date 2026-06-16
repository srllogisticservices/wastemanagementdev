from django.contrib import admin

from .models import AuditLog


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ('timestamp', 'action', 'model_name', 'user', 'ip_address')
    list_filter = ('action', 'model_name')
    readonly_fields = (
        'user', 'action', 'model_name', 'object_id', 'object_repr',
        'ip_address', 'user_agent', 'details', 'timestamp',
    )
