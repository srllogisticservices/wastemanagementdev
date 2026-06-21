from rest_framework import serializers

from apps.administration.permissions import staff_has_any_permission
from apps.reporting_dates import ReportingDateSerializerMixin

from .models import Project, ProjectStatusComment

PROVINCE_REQUIRED_TYPES = {'provincial', 'donor', 'community', 'awareness_campaign'}
STATUS_ADMIN_PERMISSIONS = ('administration.manage',)


class ProjectStatusCommentSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    status_at_comment_display = serializers.CharField(
        source='get_status_at_comment_display',
        read_only=True,
    )

    class Meta:
        model = ProjectStatusComment
        fields = (
            'id',
            'project',
            'author',
            'author_name',
            'body',
            'status_at_comment',
            'status_at_comment_display',
            'created_at',
        )
        read_only_fields = ('id', 'author', 'status_at_comment', 'created_at')

    def get_author_name(self, obj):
        if not obj.author:
            return 'Staff'
        return obj.author.get_full_name() or obj.author.username

    def create(self, validated_data):
        request = self.context['request']
        project = self.context['project']
        return ProjectStatusComment.objects.create(
            project=project,
            author=request.user,
            status_at_comment=project.status,
            **validated_data,
        )


class ProjectSerializer(ReportingDateSerializerMixin, serializers.ModelSerializer):
    province_name = serializers.CharField(source='province.name', read_only=True, allow_null=True)
    project_type_display = serializers.CharField(source='get_project_type_display', read_only=True)
    provincial_portal_url = serializers.SerializerMethodField()
    can_change_status = serializers.SerializerMethodField()
    duration_display = serializers.CharField(read_only=True)
    comment_count = serializers.IntegerField(read_only=True, required=False)

    class Meta:
        model = Project
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')

    def get_provincial_portal_url(self, obj):
        if obj.province_id:
            return f'/provincial-portal?province={obj.province_id}#programs-planning'
        return None

    def get_can_change_status(self, obj):
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        return staff_has_any_permission(request.user, *STATUS_ADMIN_PERMISSIONS)

    def _user_can_change_status(self):
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        return staff_has_any_permission(request.user, *STATUS_ADMIN_PERMISSIONS)

    def validate(self, attrs):
        project_type = attrs.get('project_type')
        if project_type is None and self.instance:
            project_type = self.instance.project_type
        province = attrs.get('province')
        if province is None and self.instance:
            province = self.instance.province

        if project_type in PROVINCE_REQUIRED_TYPES and not province:
            raise serializers.ValidationError({
                'province': 'Province is required for this project type.',
            })
        if project_type == 'j_prism_3' and province:
            raise serializers.ValidationError({
                'province': 'J-JRISMS national program projects are not assigned to a single province.',
            })

        if 'status' in attrs and not self._user_can_change_status():
            if self.instance is None:
                attrs['status'] = 'planned'
            else:
                attrs.pop('status')

        return super().validate(attrs)

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if not self._user_can_change_status():
            data['status_locked'] = True
        if 'duration_display' not in data or not data.get('duration_display'):
            data['duration_display'] = instance.duration_display
        if not hasattr(instance, 'comment_count'):
            data['comment_count'] = instance.status_comments.count()
        return data
