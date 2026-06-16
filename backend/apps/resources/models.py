from django.db import models

from apps.geography.models import Province


class Document(models.Model):
    """Resources and documents repository."""

    DOCUMENT_TYPES = [
        ('ordinance', 'Ordinance'),
        ('policy', 'Policy'),
        ('strategy', 'Strategy'),
        ('guideline', 'Guideline'),
        ('research_report', 'Research Report'),
        ('training_material', 'Training Material'),
    ]

    province = models.ForeignKey(
        Province,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='documents',
    )
    title = models.CharField(max_length=255)
    document_type = models.CharField(max_length=30, choices=DOCUMENT_TYPES)
    description = models.TextField(blank=True)
    author = models.CharField(max_length=200, blank=True)
    published_date = models.DateField(null=True, blank=True)
    file = models.FileField(upload_to='resources/%Y/%m/', blank=True, null=True)
    file_url = models.URLField(blank=True)
    file_path = models.CharField(max_length=500, blank=True)
    is_public = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'resources_document'
        ordering = ['-published_date', 'title']

    def __str__(self):
        return self.title
