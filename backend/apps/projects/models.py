from django.conf import settings
from django.db import models

from apps.geography.models import Province


class Project(models.Model):
    """National and provincial waste management projects."""

    PROJECT_TYPES = [
        ('j_prism_3', 'J-JRISMS (J-PRISM 3)'),
        ('provincial', 'Provincial Project'),
        ('donor', 'Donor Project'),
        ('community', 'Community Project'),
        ('awareness_campaign', 'Awareness Campaign'),
    ]

    STATUS_CHOICES = [
        ('planned', 'Planned'),
        ('active', 'Active'),
        ('completed', 'Completed'),
        ('suspended', 'Suspended'),
    ]

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='projects',
    )
    name = models.CharField(max_length=255)
    project_type = models.CharField(max_length=30, choices=PROJECT_TYPES)
    description = models.TextField()
    implementing_agency = models.CharField(max_length=200, blank=True)
    donor_agency = models.CharField(max_length=200, blank=True)
    contact_person = models.CharField(max_length=200, blank=True)
    contact_phone = models.CharField(max_length=50, blank=True)
    external_url = models.URLField(blank=True, help_text='Project website or document link')
    budget = models.DecimalField(max_digits=14, decimal_places=2, null=True, blank=True)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='planned',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'projects_project'
        ordering = ['-start_date']

    def __str__(self):
        return self.name

    @property
    def duration_display(self):
        end = self.end_date.isoformat() if self.end_date else 'Ongoing'
        return f'{self.start_date.isoformat()} — {end}'


class ProjectStatusComment(models.Model):
    """Staff comments referencing project status on provincial portals."""

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='status_comments',
    )
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='project_status_comments',
    )
    body = models.TextField()
    status_at_comment = models.CharField(
        max_length=20,
        choices=Project.STATUS_CHOICES,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'projects_status_comment'
        ordering = ['-created_at']

    def __str__(self):
        return f'Comment on {self.project.name} ({self.created_at:%Y-%m-%d})'
