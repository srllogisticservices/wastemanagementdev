from django.conf import settings
from django.db import models

from apps.geography.models import Province


class PortalPermission(models.Model):
    """Module-level permissions for staff roles."""

    code = models.CharField(max_length=80, unique=True)
    name = models.CharField(max_length=150)
    module = models.CharField(max_length=50)
    description = models.TextField(blank=True)

    class Meta:
        db_table = 'administration_portalpermission'
        ordering = ['module', 'code']

    def __str__(self):
        return f'{self.name} ({self.code})'


class PortalRole(models.Model):
    """Staff roles with assigned permissions and restrictions."""

    name = models.CharField(max_length=100, unique=True)
    code = models.CharField(max_length=30, unique=True)
    description = models.TextField(blank=True)
    is_staff_only = models.BooleanField(default=True)
    permissions = models.ManyToManyField(
        PortalPermission,
        blank=True,
        related_name='roles',
    )
    django_group = models.OneToOneField(
        'auth.Group',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='portal_role',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'administration_portalrole'
        ordering = ['name']

    def __str__(self):
        return self.name


class StaffProfile(models.Model):
    """Provincial and national staff profile for database access."""

    STAFF_TYPES = [
        ('national', 'National Staff'),
        ('provincial', 'Provincial Staff'),
    ]

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='staff_profile',
    )
    province = models.ForeignKey(
        Province,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='staff_members',
    )
    employee_id = models.CharField(max_length=30, unique=True)
    job_title = models.CharField(max_length=150)
    department = models.CharField(max_length=150, default='Environment and Conservation Division')
    phone = models.CharField(max_length=30, blank=True)
    organization = models.CharField(max_length=200, blank=True)
    staff_type = models.CharField(max_length=20, choices=STAFF_TYPES, default='provincial')
    roles = models.ManyToManyField(PortalRole, blank=True, related_name='staff_members')
    is_active = models.BooleanField(default=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'administration_staffprofile'
        ordering = ['province', 'user__last_name']

    def __str__(self):
        return f'{self.user.get_full_name() or self.user.username} ({self.employee_id})'

    def get_permissions(self):
        codes = set()
        for role in self.roles.filter(is_staff_only=True):
            codes.update(role.permissions.values_list('code', flat=True))
        return sorted(codes)

    def has_permission(self, code):
        return code in self.get_permissions()


class SystemSetting(models.Model):
    """Portal system configuration settings."""

    key = models.CharField(max_length=100, unique=True)
    value = models.TextField()
    description = models.CharField(max_length=255, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'administration_systemsetting'
        ordering = ['key']

    def __str__(self):
        return self.key


class DataImportExport(models.Model):
    """Data import and export operations with ECD template approval workflow."""

    OPERATION_TYPES = [
        ('import', 'Import'),
        ('export', 'Export'),
    ]

    FILE_FORMATS = [
        ('csv', 'CSV'),
        ('pdf', 'PDF'),
        ('xlsx', 'Excel (XLSX)'),
        ('json', 'JSON'),
        ('other', 'Other'),
    ]

    STATUS_CHOICES = [
        ('awaiting_approval', 'Awaiting Approval'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('pending', 'Pending'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='data_operations',
    )
    province = models.ForeignKey(
        Province,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='data_import_exports',
        help_text='Provincial scope for this import/export job',
    )
    operation_type = models.CharField(max_length=10, choices=OPERATION_TYPES)
    data_module = models.CharField(max_length=100)
    template_code = models.CharField(max_length=80, blank=True)
    file_format = models.CharField(max_length=10, choices=FILE_FORMATS, default='csv')
    file = models.FileField(upload_to='import_export/%Y/%m/', blank=True, null=True)
    file_name = models.CharField(max_length=255, blank=True)
    records_count = models.PositiveIntegerField(default=0)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='awaiting_approval',
    )
    notes = models.TextField(blank=True)
    validation_report = models.JSONField(default=dict, blank=True)
    error_log = models.TextField(blank=True)
    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='approved_data_operations',
    )
    approved_at = models.DateTimeField(null=True, blank=True)
    rejected_at = models.DateTimeField(null=True, blank=True)
    rejection_reason = models.TextField(blank=True)
    processed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'administration_dataimportexport'
        ordering = ['-created_at']
        verbose_name_plural = 'Data import/export'

    def __str__(self):
        return f'{self.operation_type} - {self.data_module}'


class BackupRecord(models.Model):
    """Database backup and recovery records."""

    backup_name = models.CharField(max_length=255)
    backup_type = models.CharField(
        max_length=20,
        choices=[
            ('full', 'Full Backup'),
            ('incremental', 'Incremental'),
            ('manual', 'Manual'),
        ],
        default='full',
    )
    file_path = models.CharField(max_length=500, blank=True)
    file_size_mb = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('completed', 'Completed'),
            ('failed', 'Failed'),
            ('in_progress', 'In Progress'),
        ],
        default='completed',
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='backups',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'administration_backuprecord'
        ordering = ['-created_at']

    def __str__(self):
        return self.backup_name
