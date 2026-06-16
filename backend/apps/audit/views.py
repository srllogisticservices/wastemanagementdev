from rest_framework import viewsets

from apps.administration.permissions import IsStaffUser

from .models import AuditLog
from .serializers import AuditLogSerializer


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.select_related('user').all()
    serializer_class = AuditLogSerializer
    permission_classes = [IsStaffUser]
    filterset_fields = ['action', 'model_name', 'user']
