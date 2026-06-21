from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from apps.audit.models import AuditLog

from .models import StaffProfile
from .serializers import PublicStaffContactSerializer, StaffProfileSerializer


def _build_user_payload(user):
    profile = getattr(user, 'staff_profile', None)
    if not profile or not profile.is_active:
        return {
            'id': user.id,
            'username': user.username,
            'is_staff': False,
            'access_type': 'public',
            'name': 'Public User',
            'role': 'Public Portal Access',
            'description': 'Read-only access to national waste management data and reports',
            'permissions': ['dashboard.view', 'provinces.view', 'categories.view'],
        }

    roles = list(profile.roles.values('id', 'name', 'code', 'description'))
    permissions = profile.get_permissions()
    display_name = user.get_full_name() or user.username

    return {
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'is_staff': True,
        'access_type': 'staff',
        'name': display_name,
        'role': ', '.join(r['name'] for r in roles) or 'Staff',
        'description': profile.job_title,
        'employee_id': profile.employee_id,
        'staff_type': profile.staff_type,
        'staff_type_display': profile.get_staff_type_display(),
        'province': profile.province_id,
        'province_name': profile.province.name if profile.province else 'National',
        'province_code': profile.province.code if profile.province else None,
        'department': profile.department,
        'phone': profile.phone,
        'organization': profile.organization,
        'roles': roles,
        'permissions': permissions,
        'portal_scope': 'provincial' if profile.staff_type == 'provincial' else 'national',
    }


@api_view(['POST'])
@permission_classes([AllowAny])
def staff_login(request):
    """Staff-only login for database access."""
    username = request.data.get('username', '').strip()
    password = request.data.get('password', '')

    if not username or not password:
        return Response({'detail': 'Username and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(username=username, password=password)
    if user is None:
        return Response({'detail': 'Invalid credentials.'}, status=status.HTTP_401_UNAUTHORIZED)

    profile = getattr(user, 'staff_profile', None)
    if not profile or not profile.is_active:
        return Response(
            {'detail': 'Staff Only Access. Your account is not authorized for database access.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    token, _ = Token.objects.get_or_create(user=user)
    AuditLog.objects.create(
        user=user,
        action='login',
        model_name='StaffProfile',
        object_repr=profile.employee_id,
        details={'username': username},
    )

    return Response({
        'token': token.key,
        'user': _build_user_payload(user),
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def staff_logout(request):
    Token.objects.filter(user=request.user).delete()
    AuditLog.objects.create(
        user=request.user,
        action='logout',
        model_name='StaffProfile',
        details={'username': request.user.username},
    )
    return Response({'detail': 'Logged out successfully.'})


@api_view(['GET'])
@permission_classes([AllowAny])
def auth_me(request):
    """Current session user or public guest profile."""
    if request.user and request.user.is_authenticated:
        if hasattr(request.user, 'staff_profile'):
            return Response(_build_user_payload(request.user))
        return Response(_build_user_payload(request.user))

    return Response({
        'id': None,
        'username': None,
        'is_staff': False,
        'access_type': 'public',
        'name': 'Public User',
        'role': 'Public Portal Access',
        'description': 'Read-only access to national waste management data and reports',
        'permissions': ['dashboard.view', 'provinces.view', 'categories.view'],
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def public_contacts(request):
    """Public staff directory for stakeholders — active profiles only, safe fields."""
    queryset = (
        StaffProfile.objects.filter(is_active=True)
        .select_related('user', 'province')
        .order_by('staff_type', 'province__name', 'user__last_name')
    )
    serializer = PublicStaffContactSerializer(queryset, many=True)
    return Response({
        'office': {
            'ministry': 'Ministry of Environment, Climate Change, Disaster Management and Meteorology',
            'division': 'Environment and Conservation Division',
            'country': 'Solomon Islands',
            'primary_phone': '788888',
        },
        'staff': serializer.data,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def staff_profiles_list(request):
    profile = getattr(request.user, 'staff_profile', None)
    if not profile or not profile.is_active:
        return Response({'detail': 'Staff access required.'}, status=status.HTTP_403_FORBIDDEN)
    if not (request.user.is_superuser or profile.has_permission('staff.view')):
        return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

    queryset = StaffProfile.objects.select_related('user', 'province').prefetch_related('roles')
    if profile.staff_type == 'provincial' and profile.province_id:
        queryset = queryset.filter(province=profile.province)

    serializer = StaffProfileSerializer(queryset, many=True)
    return Response(serializer.data)
