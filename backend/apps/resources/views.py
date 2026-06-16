from rest_framework import viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import BasePermission

from apps.administration.permissions import IsStaffUser, staff_has_any_permission
from apps.administration.scoping import ProvinceScopedQuerysetMixin

from .models import Document
from .serializers import DocumentSerializer


class CanManageDocuments(BasePermission):
    """Staff with resources.manage or administration.manage may create/update documents."""

    def has_permission(self, request, view):
        if not IsStaffUser().has_permission(request, view):
            return False
        if request.user.is_superuser:
            return True
        return staff_has_any_permission(
            request.user,
            'resources.manage',
            'administration.manage',
        )


class DocumentViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = Document.objects.select_related('province').all()
    serializer_class = DocumentSerializer
    filterset_fields = ['province', 'document_type', 'is_public']
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_permissions(self):
        if self.request.method in ('GET', 'HEAD', 'OPTIONS'):
            return []
        return [CanManageDocuments()]
