from django.contrib.auth.models import Group, User
from rest_framework import serializers

from .models import BackupRecord, DataImportExport, PortalPermission, PortalRole, StaffProfile, SystemSetting


class PortalPermissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PortalPermission
        fields = '__all__'


class PortalRoleSerializer(serializers.ModelSerializer):
    permissions = PortalPermissionSerializer(many=True, read_only=True)
    permission_codes = serializers.SerializerMethodField()

    class Meta:
        model = PortalRole
        fields = '__all__'

    def get_permission_codes(self, obj):
        return list(obj.permissions.values_list('code', flat=True))


class StaffProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)
    full_name = serializers.SerializerMethodField()
    province_name = serializers.CharField(source='province.name', read_only=True, allow_null=True)
    staff_type_display = serializers.CharField(source='get_staff_type_display', read_only=True)
    role_names = serializers.SerializerMethodField()
    permissions = serializers.SerializerMethodField()

    class Meta:
        model = StaffProfile
        fields = '__all__'

    def get_full_name(self, obj):
        return obj.user.get_full_name() or obj.user.username

    def get_role_names(self, obj):
        return list(obj.roles.values_list('name', flat=True))

    def get_permissions(self, obj):
        return obj.get_permissions()


class SystemSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = SystemSetting
        fields = '__all__'


class DataImportExportSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True, allow_null=True)
    approved_by_name = serializers.CharField(source='approved_by.username', read_only=True, allow_null=True)
    province_name = serializers.CharField(source='province.name', read_only=True, allow_null=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = DataImportExport
        fields = '__all__'
        read_only_fields = [
            'user', 'status', 'records_count', 'validation_report', 'error_log',
            'approved_by', 'approved_at', 'rejected_at', 'rejection_reason',
            'processed_at', 'created_at', 'updated_at',
        ]

    def get_file_url(self, obj):
        if obj.file:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.file.url)
            return obj.file.url
        return None


class DataImportUploadSerializer(serializers.Serializer):
    template_code = serializers.CharField(max_length=80)
    file_format = serializers.ChoiceField(choices=DataImportExport.FILE_FORMATS)
    file = serializers.FileField()
    notes = serializers.CharField(required=False, allow_blank=True)


class DataExportRequestSerializer(serializers.Serializer):
    template_code = serializers.CharField(max_length=80)
    file_format = serializers.ChoiceField(choices=DataImportExport.FILE_FORMATS, default='csv')
    notes = serializers.CharField(required=False, allow_blank=True)


class DataImportRejectSerializer(serializers.Serializer):
    rejection_reason = serializers.CharField(required=False, allow_blank=True)


class BackupRecordSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(source='created_by.username', read_only=True, allow_null=True)

    class Meta:
        model = BackupRecord
        fields = '__all__'


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'is_active', 'is_staff', 'date_joined']
        read_only_fields = fields


class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Group
        fields = ['id', 'name']
        read_only_fields = fields
