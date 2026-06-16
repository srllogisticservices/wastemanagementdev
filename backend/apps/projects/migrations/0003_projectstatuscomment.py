import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ('projects', '0002_project_contact_fields'),
    ]

    operations = [
        migrations.CreateModel(
            name='ProjectStatusComment',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('body', models.TextField()),
                ('status_at_comment', models.CharField(
                    choices=[
                        ('planned', 'Planned'),
                        ('active', 'Active'),
                        ('completed', 'Completed'),
                        ('suspended', 'Suspended'),
                    ],
                    max_length=20,
                )),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('author', models.ForeignKey(
                    null=True,
                    on_delete=django.db.models.deletion.SET_NULL,
                    related_name='project_status_comments',
                    to=settings.AUTH_USER_MODEL,
                )),
                ('project', models.ForeignKey(
                    on_delete=django.db.models.deletion.CASCADE,
                    related_name='status_comments',
                    to='projects.project',
                )),
            ],
            options={
                'db_table': 'projects_status_comment',
                'ordering': ['-created_at'],
            },
        ),
    ]
