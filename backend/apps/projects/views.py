from django.db.models import Count
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.administration.permissions import IsStaffUser, staff_has_any_permission
from apps.administration.scoping import ProvinceScopedQuerysetMixin

from .models import Project
from .serializers import ProjectSerializer, ProjectStatusCommentSerializer

MANAGE_PERMISSIONS = ('projects.manage', 'administration.manage')
STATUS_PERMISSIONS = ('administration.manage',)
COMMENT_PERMISSIONS = (
    'projects.view',
    'projects.manage',
    'provincial_portal.view',
    'provincial_portal.manage',
    'administration.manage',
)


class ProjectViewSet(ProvinceScopedQuerysetMixin, viewsets.ModelViewSet):
    queryset = Project.objects.select_related('province').annotate(
        comment_count=Count('status_comments'),
    )
    serializer_class = ProjectSerializer
    filterset_fields = ['province', 'project_type', 'status']

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def get_queryset(self):
        qs = super().get_queryset()
        params = self.request.query_params
        if project_type := params.get('project_type'):
            qs = qs.filter(project_type=project_type)
        if province_id := params.get('province'):
            qs = qs.filter(province_id=province_id)
        if status_val := params.get('status'):
            qs = qs.filter(status=status_val)
        return qs

    def _require_manage(self, request):
        if request.user.is_superuser:
            return
        if not IsStaffUser().has_permission(request, self):
            self.permission_denied(request)
        if not staff_has_any_permission(request.user, *MANAGE_PERMISSIONS):
            self.permission_denied(request, message='Project management permission required.')

    def _require_comment(self, request):
        if request.user.is_superuser:
            return
        if not IsStaffUser().has_permission(request, self):
            self.permission_denied(request)
        if not staff_has_any_permission(request.user, *COMMENT_PERMISSIONS):
            self.permission_denied(request, message='Permission required to comment on project status.')

    def create(self, request, *args, **kwargs):
        self._require_manage(request)
        return super().create(request, *args, **kwargs)

    def update(self, request, *args, **kwargs):
        self._require_manage(request)
        return super().update(request, *args, **kwargs)

    def partial_update(self, request, *args, **kwargs):
        self._require_manage(request)
        return super().partial_update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        self._require_manage(request)
        return super().destroy(request, *args, **kwargs)

    @action(detail=True, methods=['patch'], url_path='status')
    def update_status(self, request, pk=None):
        if not request.user.is_superuser and not staff_has_any_permission(
            request.user, *STATUS_PERMISSIONS
        ):
            return Response(
                {'detail': 'Only administrators can change project status.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        project = self.get_object()
        new_status = request.data.get('status')
        valid_statuses = {choice[0] for choice in Project.STATUS_CHOICES}
        if new_status not in valid_statuses:
            return Response({'detail': 'Invalid status value.'}, status=status.HTTP_400_BAD_REQUEST)
        project.status = new_status
        project.save(update_fields=['status', 'updated_at'])
        serializer = self.get_serializer(project)
        return Response(serializer.data)

    @action(detail=True, methods=['get', 'post'], url_path='comments')
    def comments(self, request, pk=None):
        project = self.get_object()
        if request.method == 'GET':
            if not request.user.is_authenticated:
                return Response({'detail': 'Authentication required.'}, status=status.HTTP_401_UNAUTHORIZED)
            comments = project.status_comments.select_related(
                'author',
                'author__staff_profile',
            )
            serializer = ProjectStatusCommentSerializer(comments, many=True)
            return Response(serializer.data)

        self._require_comment(request)
        serializer = ProjectStatusCommentSerializer(
            data=request.data,
            context={'request': request, 'project': project},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['get'], url_path='status-reference', permission_classes=[IsAuthenticated])
    def status_reference(self, request, pk=None):
        """Summary reference for provincial portal status view."""
        project = self.get_object()
        comments = project.status_comments.select_related(
            'author',
            'author__staff_profile',
        )[:20]
        return Response({
            'project': self.get_serializer(project).data,
            'status_reference': {
                'project_type': project.project_type,
                'project_type_display': project.get_project_type_display(),
                'implementing_agency': project.implementing_agency,
                'donor_agency': project.donor_agency,
                'duration': project.duration_display,
                'status': project.status,
                'status_display': project.get_status_display(),
            },
            'comments': ProjectStatusCommentSerializer(comments, many=True).data,
        })
