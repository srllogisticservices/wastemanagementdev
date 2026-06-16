from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('projects', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='project',
            name='contact_person',
            field=models.CharField(blank=True, max_length=200),
        ),
        migrations.AddField(
            model_name='project',
            name='contact_phone',
            field=models.CharField(blank=True, max_length=50),
        ),
        migrations.AddField(
            model_name='project',
            name='external_url',
            field=models.URLField(blank=True, help_text='Project website or document link'),
        ),
        migrations.AddField(
            model_name='project',
            name='implementing_agency',
            field=models.CharField(blank=True, max_length=200),
        ),
        migrations.AlterField(
            model_name='project',
            name='project_type',
            field=models.CharField(
                choices=[
                    ('j_prism_3', 'J-JRISMS (J-PRISM 3)'),
                    ('provincial', 'Provincial Project'),
                    ('donor', 'Donor Project'),
                    ('community', 'Community Project'),
                    ('awareness_campaign', 'Awareness Campaign'),
                ],
                max_length=30,
            ),
        ),
    ]
