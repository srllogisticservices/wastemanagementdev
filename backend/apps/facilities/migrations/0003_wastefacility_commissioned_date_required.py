from django.db import migrations, models
from django.utils import timezone


def backfill_facility_dates(apps, schema_editor):
    WasteFacility = apps.get_model('facilities', 'WasteFacility')
    for facility in WasteFacility.objects.filter(commissioned_date__isnull=True):
        created = getattr(facility, 'created_at', None)
        facility.commissioned_date = created.date() if created else timezone.now().date()
        facility.save(update_fields=['commissioned_date'])


class Migration(migrations.Migration):

    dependencies = [
        ('facilities', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(backfill_facility_dates, migrations.RunPython.noop),
        migrations.AlterField(
            model_name='wastefacility',
            name='commissioned_date',
            field=models.DateField(
                help_text='Record date for reporting and trend analysis (Power BI).',
            ),
        ),
    ]
