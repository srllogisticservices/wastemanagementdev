from rest_framework.permissions import BasePermission

from apps.administration.permissions import IsStaffUser, staff_has_any_permission


class CanManageCompliance(BasePermission):
    """Staff with compliance.manage or administration.manage may create/update records."""

    def has_permission(self, request, view):
        if not IsStaffUser().has_permission(request, view):
            return False
        if request.user.is_superuser:
            return True
        return staff_has_any_permission(
            request.user,
            'compliance.manage',
            'administration.manage',
        )
