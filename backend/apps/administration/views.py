import os
from datetime import datetime

from django.core.files.base import ContentFile
from django.http import HttpResponse
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .import_export_service import (
    ECD_TEMPLATES,
    NATIONAL_ONLY_TEMPLATES,
    execute_import,
    generate_export_csv,
    generate_template_csv,
    get_template_list,
    validate_import_file,
)
from .models import BackupRecord, DataImportExport, PortalPermission, PortalRole, StaffProfile, SystemSetting
from .permissions import HasPortalPermission, IsStaffUser, staff_has_any_permission
from .scoping import get_staff_profile, is_provincial_staff
from .serializers import (
    BackupRecordSerializer,
    DataExportRequestSerializer,
    DataImportExportSerializer,
    DataImportRejectSerializer,
    DataImportUploadSerializer,
    PortalPermissionSerializer,
    PortalRoleSerializer,
    StaffProfileSerializer,
    StaffProfileWriteSerializer,
    SystemSettingSerializer,
)


class SystemSettingViewSet(viewsets.ModelViewSet):
    queryset = SystemSetting.objects.all()
    serializer_class = SystemSettingSerializer
    lookup_field = 'key'

    def get_permissions(self):
        if self.request.method in ('GET', 'HEAD', 'OPTIONS'):
            return [AllowAny()]
        return [IsStaffUser(), HasPortalPermission()]

    required_permission = 'administration.manage'


class DataImportExportViewSet(viewsets.ModelViewSet):
    queryset = DataImportExport.objects.select_related('user', 'approved_by', 'province').all()
    serializer_class = DataImportExportSerializer
    filterset_fields = ['operation_type', 'data_module', 'status', 'template_code']
    http_method_names = ['get', 'post', 'head', 'options']

    VIEW_PERMISSIONS = (
        'data_import_export.view',
        'data_import_export.submit',
        'administration.view',
        'administration.manage',
    )
    SUBMIT_PERMISSIONS = ('data_import_export.submit', 'administration.manage')
    APPROVE_PERMISSIONS = ('data_import_export.approve', 'administration.manage')

    def get_queryset(self):
        qs = super().get_queryset()
        profile = get_staff_profile(self.request.user)
        if profile and profile.staff_type == 'provincial' and profile.province_id:
            return qs.filter(province=profile.province)
        return qs

    def _require_permissions(self, request, codes):
        if not IsStaffUser().has_permission(request, self):
            self.permission_denied(request)
        if request.user.is_superuser:
            return
        if not staff_has_any_permission(request.user, *codes):
            self.permission_denied(request)

    def list(self, request, *args, **kwargs):
        self._require_permissions(request, self.VIEW_PERMISSIONS)
        return super().list(request, *args, **kwargs)

    def retrieve(self, request, *args, **kwargs):
        self._require_permissions(request, self.VIEW_PERMISSIONS)
        return super().retrieve(request, *args, **kwargs)

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def _job_province(self, request):
        profile = get_staff_profile(request.user)
        if profile and profile.staff_type == 'provincial' and profile.province_id:
            return profile.province
        return None

    def _can_use_template(self, request, template_code):
        if template_code in NATIONAL_ONLY_TEMPLATES and is_provincial_staff(request.user):
            return False
        return template_code in ECD_TEMPLATES

    def create(self, request, *args, **kwargs):
        return Response(
            {'detail': 'Use POST /import-export/upload/ or /import-export/request-export/'},
            status=status.HTTP_405_METHOD_NOT_ALLOWED,
        )

    @action(detail=False, methods=['get'], url_path='templates')
    def templates(self, request):
        self._require_permissions(request, self.VIEW_PERMISSIONS)
        provincial_only = is_provincial_staff(request.user)
        return Response(get_template_list(provincial_only=provincial_only))

    @action(detail=False, methods=['get'], url_path='download-template')
    def download_template(self, request):
        self._require_permissions(request, self.VIEW_PERMISSIONS)
        template_code = request.query_params.get('template_code')
        if not template_code or not self._can_use_template(request, template_code):
            return Response({'detail': 'Invalid template_code'}, status=status.HTTP_400_BAD_REQUEST)
        province = self._job_province(request)
        province_code = province.code if province else None
        csv_content = generate_template_csv(template_code, province_code=province_code)
        response = HttpResponse(csv_content, content_type='text/csv')
        response['Content-Disposition'] = f'attachment; filename="ecd_{template_code}_template.csv"'
        return response

    @action(detail=False, methods=['post'], url_path='upload')
    def upload(self, request):
        self._require_permissions(request, self.SUBMIT_PERMISSIONS)
        serializer = DataImportUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        template_code = data['template_code']
        if not self._can_use_template(request, template_code):
            return Response({'detail': 'Unknown or restricted ECD template'}, status=status.HTTP_400_BAD_REQUEST)

        meta = ECD_TEMPLATES[template_code]
        uploaded = data['file']
        province = self._job_province(request)
        province_code = province.code if province else None
        report = validate_import_file(
            template_code, data['file_format'], uploaded, province_code=province_code,
        )
        uploaded.seek(0)

        scope = report.get('provincial_scope') or {}
        if province_code and scope.get('active') and not scope.get('valid'):
            report['valid'] = False
            if not report.get('errors'):
                report['errors'] = [
                    f'File province codes do not match your provincial portal ({province_code}).'
                ]

        record = DataImportExport.objects.create(
            user=request.user,
            province=province,
            operation_type='import',
            data_module=meta['label'],
            template_code=template_code,
            file_format=data['file_format'],
            file_name=uploaded.name,
            file=uploaded,
            notes=data.get('notes', ''),
            validation_report=report,
            records_count=report.get('row_count', 0),
            status='awaiting_approval' if report.get('valid') else 'failed',
            error_log='; '.join(report.get('errors', [])) if not report.get('valid') else '',
        )

        out = DataImportExportSerializer(record, context={'request': request})
        return Response(out.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['post'], url_path='request-export')
    def request_export(self, request):
        self._require_permissions(request, self.SUBMIT_PERMISSIONS)
        serializer = DataExportRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        template_code = data['template_code']
        file_format = data.get('file_format', 'csv')

        if not self._can_use_template(request, template_code):
            return Response({'detail': 'Unknown or restricted ECD template'}, status=status.HTTP_400_BAD_REQUEST)
        if file_format != 'csv':
            return Response(
                {'detail': 'Automatic export currently supports CSV format only.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        meta = ECD_TEMPLATES[template_code]
        province = self._job_province(request)
        record = DataImportExport.objects.create(
            user=request.user,
            province=province,
            operation_type='export',
            data_module=meta['label'],
            template_code=template_code,
            file_format=file_format,
            notes=data.get('notes', ''),
            status='awaiting_approval',
        )
        out = DataImportExportSerializer(record, context={'request': request})
        return Response(out.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        self._require_permissions(request, self.APPROVE_PERMISSIONS)
        record = self.get_object()
        if record.status != 'awaiting_approval':
            return Response({'detail': 'Only awaiting_approval records can be approved.'}, status=400)

        profile = get_staff_profile(request.user)
        if (
            profile
            and profile.staff_type == 'provincial'
            and profile.province_id
            and record.province_id
            and record.province_id != profile.province_id
        ):
            return Response(
                {
                    'detail': (
                        'You may only approve import/export jobs for your assigned province '
                        f'({profile.province.code}).'
                    ),
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        record.status = 'approved'
        record.approved_by = request.user
        record.approved_at = timezone.now()
        record.save(update_fields=['status', 'approved_by', 'approved_at', 'updated_at'])

        record.status = 'processing'
        record.save(update_fields=['status', 'updated_at'])

        if record.operation_type == 'import':
            success, count, error = execute_import(record)
            record.records_count = count
            record.processed_at = timezone.now()
            if success:
                record.status = 'completed'
            else:
                record.status = 'failed'
                record.error_log = error
            record.save()
        else:
            try:
                csv_content, count = generate_export_csv(record.template_code, province=record.province)
                prefix = record.province.code.lower() if record.province else 'national'
                filename = f'ecd_{prefix}_{record.template_code}_export_{datetime.now():%Y%m%d_%H%M%S}.csv'
                record.file.save(filename, ContentFile(csv_content.encode('utf-8')), save=False)
                record.file_name = filename
                record.records_count = count
                record.status = 'completed'
                record.processed_at = timezone.now()
                record.save()
            except Exception as exc:
                record.status = 'failed'
                record.error_log = str(exc)
                record.processed_at = timezone.now()
                record.save()

        out = DataImportExportSerializer(record, context={'request': request})
        return Response(out.data)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        self._require_permissions(request, self.APPROVE_PERMISSIONS)
        record = self.get_object()
        if record.status != 'awaiting_approval':
            return Response({'detail': 'Only awaiting_approval records can be rejected.'}, status=400)

        body = DataImportRejectSerializer(data=request.data)
        body.is_valid(raise_exception=True)

        record.status = 'rejected'
        record.approved_by = request.user
        record.rejected_at = timezone.now()
        record.rejection_reason = body.validated_data.get('rejection_reason', '')
        record.save()

        out = DataImportExportSerializer(record, context={'request': request})
        return Response(out.data)

    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        self._require_permissions(request, self.VIEW_PERMISSIONS)
        record = self.get_object()
        if not record.file:
            return Response({'detail': 'No file available'}, status=status.HTTP_404_NOT_FOUND)

        ext = os.path.splitext(record.file_name or record.file.name)[1] or '.csv'
        content_types = {
            '.csv': 'text/csv',
            '.pdf': 'application/pdf',
            '.json': 'application/json',
            '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        }
        content_type = content_types.get(ext.lower(), 'application/octet-stream')

        response = HttpResponse(record.file.read(), content_type=content_type)
        response['Content-Disposition'] = f'attachment; filename="{record.file_name or "export.csv"}"'
        return response


class BackupRecordViewSet(viewsets.ModelViewSet):
    queryset = BackupRecord.objects.select_related('created_by').all()
    serializer_class = BackupRecordSerializer
    filterset_fields = ['backup_type', 'status']
    permission_classes = [IsStaffUser, HasPortalPermission]
    required_permission = 'administration.manage'


class StaffProfileViewSet(viewsets.ModelViewSet):
    queryset = StaffProfile.objects.select_related('user', 'province').prefetch_related('roles', 'roles__permissions')
    serializer_class = StaffProfileSerializer
    permission_classes = [IsStaffUser, HasPortalPermission]
    required_permission = 'staff.view'
    filterset_fields = ['province', 'staff_type', 'is_active']
    http_method_names = ['get', 'post', 'patch', 'head', 'options']

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return StaffProfileWriteSerializer
        return StaffProfileSerializer

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update'):
            self.required_permission = 'staff.manage'
        else:
            self.required_permission = 'staff.view'
        return [IsStaffUser(), HasPortalPermission()]

    def get_queryset(self):
        qs = super().get_queryset()
        profile = getattr(self.request.user, 'staff_profile', None)
        if profile and profile.staff_type == 'provincial' and profile.province_id:
            return qs.filter(province=profile.province)
        return qs

    def perform_create(self, serializer):
        profile = get_staff_profile(self.request.user)
        if profile and profile.staff_type == 'provincial' and profile.province_id:
            serializer.save(province_id=profile.province_id, staff_type='provincial')
        else:
            serializer.save()

    def perform_update(self, serializer):
        profile = get_staff_profile(self.request.user)
        if profile and profile.staff_type == 'provincial' and profile.province_id:
            serializer.save(province_id=profile.province_id, staff_type='provincial')
        else:
            serializer.save()


class PortalRoleViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = PortalRole.objects.prefetch_related('permissions').all()
    serializer_class = PortalRoleSerializer
    permission_classes = [IsStaffUser, HasPortalPermission]
    required_permission = 'roles.view'


class PortalPermissionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = PortalPermission.objects.all()
    serializer_class = PortalPermissionSerializer
    permission_classes = [IsStaffUser, HasPortalPermission]
    required_permission = 'roles.view'
