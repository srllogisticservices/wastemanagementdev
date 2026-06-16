# Province scope for provincial staff import/export jobs

from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('geography', '0001_initial'),
        ('administration', '0003_dataimportexport_approval'),
    ]

    operations = [
        migrations.AddField(
            model_name='dataimportexport',
            name='province',
            field=models.ForeignKey(
                blank=True,
                help_text='Provincial scope for this import/export job',
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name='data_import_exports',
                to='geography.province',
            ),
        ),
    ]
