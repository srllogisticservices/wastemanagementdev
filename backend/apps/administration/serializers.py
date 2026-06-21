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


class PublicStaffContactSerializer(serializers.ModelSerializer):
    """Public-facing staff directory — no usernames, roles, or permissions."""

    name = serializers.SerializerMethodField()
    province_name = serializers.CharField(source='province.name', read_only=True, allow_null=True)
    staff_type_display = serializers.CharField(source='get_staff_type_display', read_only=True)
    coverage_area = serializers.SerializerMethodField()
    email = serializers.SerializerMethodField()

    class Meta:
        model = StaffProfile
        fields = (
            'name',
            'job_title',
            'department',
            'organization',
            'phone',
            'email',
            'province_name',
            'staff_type_display',
            'coverage_area',
        )

    def get_name(self, obj):
        full_name = obj.user.get_full_name()
        if full_name and full_name.strip():
            return full_name
        return obj.job_title

    def get_coverage_area(self, obj):
        if obj.staff_type == 'national':
            return 'National — all provinces'
        if obj.province_id:
            return obj.province.name
        return 'National'

    def get_email(self, obj):
        email = (obj.user.email or '').strip()
        return email


class StaffProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)
    full_name = serializers.SerializerMethodField()
    province_name = serializers.CharField(source='province.name', read_only=True, allow_null=True)
    staff_type_display = serializers.CharField(source='get_staff_type_display', read_only=True)
    role_names = serializers.SerializerMethodField()
    role_ids = serializers.SerializerMethodField()
    permissions = serializers.SerializerMethodField()
    first_name = serializers.CharField(source='user.first_name', read_only=True)
    last_name = serializers.CharField(source='user.last_name', read_only=True)

    class Meta:
        model = StaffProfile
        fields = [
            'id',
            'user',
            'username',
            'email',
            'full_name',
            'employee_id',
            'job_title',
            'department',
            'phone',
            'organization',
            'staff_type',
            'staff_type_display',
            'province',
            'province_name',
            'role_names',
            'role_ids',
            'permissions',
            'first_name',
            'last_name',
            'is_active',
            'notes',
            'created_at',
            'updated_at',
        ]
        read_only_fields = fields

    def get_full_name(self, obj):
        return obj.user.get_full_name() or obj.user.username

    def get_role_names(self, obj):
        return list(obj.roles.values_list('name', flat=True))

    def get_role_ids(self, obj):
        return list(obj.roles.values_list('id', flat=True))

    def get_permissions(self, obj):
        return obj.get_permissions()


class StaffProfileWriteSerializer(serializers.ModelSerializer):
    username = serializers.CharField(write_only=True, required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, required=False, allow_blank=True, min_length=6)
    email = serializers.EmailField(write_only=True, required=False, allow_blank=True)
    first_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    last_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    roles = serializers.PrimaryKeyRelatedField(
        queryset=PortalRole.objects.all(),
        many=True,
        required=False,
    )

    class Meta:
        model = StaffProfile
        fields = [
            'employee_id',
            'job_title',
            'department',
            'phone',
            'organization',
            'staff_type',
            'province',
            'roles',
            'is_active',
            'notes',
            'username',
            'password',
            'email',
            'first_name',
            'last_name',
        ]

    def validate(self, attrs):
        if self.instance is None and not (attrs.get('username') or '').strip():
            raise serializers.ValidationError({'username': 'Username is required.'})
        staff_type = attrs.get('staff_type', getattr(self.instance, 'staff_type', 'provincial'))
        province = attrs.get('province', getattr(self.instance, 'province', None))
        if staff_type == 'provincial' and not province:
            raise serializers.ValidationError({'province': 'Province is required for provincial staff.'})
        if staff_type == 'national':
            attrs['province'] = None
        return attrs

    def validate_username(self, value):
        username = (value or '').strip()
        if not username:
            if self.instance:
                return self.instance.user.username
            raise serializers.ValidationError('Username is required.')
        qs = User.objects.filter(username__iexact=username)
        if self.instance:
            qs = qs.exclude(pk=self.instance.user_id)
        if qs.exists():
            raise serializers.ValidationError('This username is already in use.')
        return username

    def create(self, validated_data):
        roles = validated_data.pop('roles', [])
        username = validated_data.pop('username')
        password = validated_data.pop('password', '')
        email = validated_data.pop('email', '')
        first_name = validated_data.pop('first_name', '')
        last_name = validated_data.pop('last_name', '')

        if not password:
            raise serializers.ValidationError({'password': 'Password is required when creating a user.'})

        user = User.objects.create_user(
            username=username,
            password=password,
            email=email,
            first_name=first_name,
            last_name=last_name,
            is_staff=True,
        )
        profile = StaffProfile.objects.create(user=user, **validated_data)
        if roles:
            profile.roles.set(roles)
        return profile

    def update(self, instance, validated_data):
        roles = validated_data.pop('roles', None)
        password = validated_data.pop('password', None)
        email = validated_data.pop('email', None)
        first_name = validated_data.pop('first_name', None)
        last_name = validated_data.pop('last_name', None)
        username = validated_data.pop('username', None)
        user = instance.user
        if username is not None and username.strip():
            user.username = username.strip()
        if email is not None:
            user.email = email
        if first_name is not None:
            user.first_name = first_name
        if last_name is not None:
            user.last_name = last_name
        if password:
            user.set_password(password)
        user.is_staff = True
        user.save()

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if roles is not None:
            instance.roles.set(roles)
        return instance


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
