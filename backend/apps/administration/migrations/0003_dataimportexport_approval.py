# Generated migration for DataImportExport approval workflow

from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ('administration', '0002_portalpermission_portalrole_staffprofile'),
    ]

    operations = [
        migrations.AddField(
            model_name='dataimportexport',
            name='approved_at',
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='dataimportexport',
            name='approved_by',
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name='approved_data_operations',
                to=settings.AUTH_USER_MODEL,
            ),
        ),
        migrations.AddField(
            model_name='dataimportexport',
            name='error_log',
            field=models.TextField(blank=True),
        ),
        migrations.AddField(
            model_name='dataimportexport',
            name='file',
            field=models.FileField(blank=True, null=True, upload_to='import_export/%Y/%m/'),
        ),
        migrations.AddField(
            model_name='dataimportexport',
            name='file_format',
            field=models.CharField(
                choices=[
                    ('csv', 'CSV'),
                    ('pdf', 'PDF'),
                    ('xlsx', 'Excel (XLSX)'),
                    ('json', 'JSON'),
                    ('other', 'Other'),
                ],
                default='csv',
                max_length=10,
            ),
        ),
        migrations.AddField(
            model_name='dataimportexport',
            name='processed_at',
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='dataimportexport',
            name='rejected_at',
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='dataimportexport',
            name='rejection_reason',
            field=models.TextField(blank=True),
        ),
        migrations.AddField(
            model_name='dataimportexport',
            name='template_code',
            field=models.CharField(blank=True, max_length=80),
        ),
        migrations.AddField(
            model_name='dataimportexport',
            name='updated_at',
            field=models.DateTimeField(auto_now=True),
        ),
        migrations.AddField(
            model_name='dataimportexport',
            name='validation_report',
            field=models.JSONField(blank=True, default=dict),
        ),
        migrations.AlterField(
            model_name='dataimportexport',
            name='status',
            field=models.CharField(
                choices=[
                    ('awaiting_approval', 'Awaiting Approval'),
                    ('approved', 'Approved'),
                    ('rejected', 'Rejected'),
                    ('processing', 'Processing'),
                    ('completed', 'Completed'),
                    ('failed', 'Failed'),
                    ('pending', 'Pending'),
                ],
                default='awaiting_approval',
                max_length=20,
            ),
        ),
    ]
