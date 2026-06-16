from rest_framework.permissions import BasePermission


class IsStaffUser(BasePermission):
    """Only authenticated users with an active staff profile."""

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        profile = getattr(user, 'staff_profile', None)
        return profile is not None and profile.is_active


class HasPortalPermission(BasePermission):
    """Check staff has a specific portal permission code."""

    permission_code = None

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        profile = getattr(user, 'staff_profile', None)
        if not profile or not profile.is_active:
            return False
        if user.is_superuser:
            return True
        code = getattr(view, 'required_permission', None) or self.permission_code
        if not code:
            return True
        return profile.has_permission(code)


def staff_has_permission(user, code):
    if not user or not user.is_authenticated:
        return False
    if user.is_superuser:
        return True
    profile = getattr(user, 'staff_profile', None)
    if not profile or not profile.is_active:
        return False
    return profile.has_permission(code)


def staff_has_any_permission(user, *codes):
    return any(staff_has_permission(user, code) for code in codes)


def can_view_provincial_portal(user):
    """Provincial staff or national administrators with full data access."""
    if not user or not user.is_authenticated:
        return False
    if user.is_superuser:
        return True
    profile = getattr(user, 'staff_profile', None)
    if not profile or not profile.is_active:
        return False
    if profile.has_permission('provincial_portal.view'):
        return True
    if profile.staff_type == 'national' and (
        profile.has_permission('provinces.view')
        or profile.has_permission('administration.manage')
        or profile.has_permission('administration.view')
    ):
        return True
    return False


class StaffWriteOrReadOnly(BasePermission):
    """Public read access; active staff required for create/update/delete."""

    def has_permission(self, request, view):
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return True
        profile = getattr(request.user, 'staff_profile', None)
        return (
            request.user
            and request.user.is_authenticated
            and profile is not None
            and profile.is_active
        )
