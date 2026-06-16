from django.conf import settings
from django.db import models


class AuditLog(models.Model):
    """System audit trail for data changes and API access."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='audit_logs',
    )
    action = models.CharField(
        max_length=20,
        choices=[
            ('create', 'Create'),
            ('update', 'Update'),
            ('delete', 'Delete'),
            ('view', 'View'),
            ('login', 'Login'),
            ('logout', 'Logout'),
            ('api', 'API Access'),
        ],
    )
    model_name = models.CharField(max_length=100, blank=True)
    object_id = models.CharField(max_length=50, blank=True)
    object_repr = models.CharField(max_length=255, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.CharField(max_length=500, blank=True)
    details = models.JSONField(default=dict, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'audit_auditlog'
        ordering = ['-timestamp']

    def __str__(self):
        user = self.user.username if self.user else 'Anonymous'
        return f'{self.action} - {self.model_name} by {user}'
