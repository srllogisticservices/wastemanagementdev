"""Province-scoped data access for provincial staff."""


def get_staff_profile(user):
    if not user or not user.is_authenticated:
        return None
    return getattr(user, 'staff_profile', None)


def is_provincial_staff(user):
    profile = get_staff_profile(user)
    return (
        profile is not None
        and profile.is_active
        and profile.staff_type == 'provincial'
        and profile.province_id is not None
    )


def is_national_staff(user):
    profile = get_staff_profile(user)
    return (
        profile is not None
        and profile.is_active
        and profile.staff_type == 'national'
    )


def get_staff_province_id(user):
    profile = get_staff_profile(user)
    if profile and profile.is_active and profile.province_id:
        return profile.province_id
    return None


def filter_by_staff_province(queryset, user):
    """Restrict queryset to the staff member's assigned province."""
    province_id = get_staff_province_id(user)
    profile = get_staff_profile(user)
    if not profile or not profile.is_active:
        return queryset

    if profile.staff_type == 'national' or user.is_superuser:
        return queryset

    if profile.staff_type == 'provincial' and province_id:
        model = queryset.model
        if model.__name__ == 'Province':
            return queryset.filter(pk=province_id)
        if hasattr(model, 'province_id'):
            return queryset.filter(province_id=province_id)
        if hasattr(model, 'province'):
            return queryset.filter(province_id=province_id)

    return queryset


def record_belongs_to_staff_province(instance, user):
    """Ensure a model instance is within the staff member's province."""
    profile = get_staff_profile(user)
    if not profile or not profile.is_active:
        return True
    if profile.staff_type == 'national' or user.is_superuser:
        return True
    if profile.staff_type == 'provincial' and profile.province_id:
        if instance.__class__.__name__ == 'Province':
            return instance.pk == profile.province_id
        if hasattr(instance, 'province_id'):
            return instance.province_id == profile.province_id
    return True


class ProvinceScopedQuerysetMixin:
    """Auto-filter querysets and enforce province on create/update for provincial staff."""

    province_field = 'province'

    def get_queryset(self):
        queryset = super().get_queryset()
        return filter_by_staff_province(queryset, self.request.user)

    def _inject_staff_province(self, data):
        """Attach assigned province for provincial staff before serializer validation."""
        profile = get_staff_profile(self.request.user)
        if not profile or profile.staff_type != 'provincial' or not profile.province_id:
            return data

        model = self.get_queryset().model
        if not hasattr(model, 'province'):
            return data

        if hasattr(data, 'copy'):
            data = data.copy()
        else:
            data = dict(data)

        if not data.get('province') and not data.get('province_id'):
            data['province'] = profile.province_id
        return data

    def get_serializer(self, *args, **kwargs):
        if kwargs.get('data') is not None:
            kwargs['data'] = self._inject_staff_province(kwargs['data'])
        return super().get_serializer(*args, **kwargs)

    def perform_create(self, serializer):
        profile = get_staff_profile(self.request.user)
        if profile and profile.staff_type == 'provincial' and profile.province_id:
            if hasattr(serializer.Meta.model, 'province'):
                serializer.save(province=profile.province)
                return
        serializer.save()

    def perform_update(self, serializer):
        profile = get_staff_profile(self.request.user)
        if profile and profile.staff_type == 'provincial' and profile.province_id:
            if hasattr(serializer.Meta.model, 'province'):
                serializer.save(province=profile.province)
                return
        serializer.save()

    def get_object(self):
        obj = super().get_object()
        if not record_belongs_to_staff_province(obj, self.request.user):
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('You may only access data for your assigned province.')
        return obj
