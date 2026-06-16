from django.db import models

from apps.geography.models import Province
from apps.waste_categories.models import WasteCategory


class ProvincialReports(models.Model):
    """Provincial-level waste management reports."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='reports',
    )
    title = models.CharField(max_length=255)
    report_type = models.CharField(
        max_length=50,
        choices=[
            ('annual', 'Annual Report'),
            ('quarterly', 'Quarterly Report'),
            ('compliance', 'Compliance Report'),
            ('audit', 'Audit Report'),
            ('other', 'Other'),
        ],
        default='annual',
    )
    report_date = models.DateField()
    period_start = models.DateField(null=True, blank=True)
    period_end = models.DateField(null=True, blank=True)
    summary = models.TextField()
    file_url = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'reports_provincialreports'
        ordering = ['-report_date']
        verbose_name_plural = 'Provincial reports'

    def __str__(self):
        return f'{self.title} ({self.province.name})'


class NationalReports(models.Model):
    """National-level waste management reports."""

    title = models.CharField(max_length=255)
    report_type = models.CharField(
        max_length=50,
        choices=[
            ('annual', 'Annual Report'),
            ('policy', 'Policy Report'),
            ('statistics', 'Statistics Report'),
            ('strategy', 'Strategy Report'),
            ('other', 'Other'),
        ],
        default='annual',
    )
    report_date = models.DateField()
    period_start = models.DateField(null=True, blank=True)
    period_end = models.DateField(null=True, blank=True)
    summary = models.TextField()
    file_url = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'reports_nationalreports'
        ordering = ['-report_date']
        verbose_name_plural = 'National reports'

    def __str__(self):
        return self.title


class DashboardAnalytics(models.Model):
    """Aggregated metrics for dashboard visualization."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='dashboard_metrics',
    )
    category = models.ForeignKey(
        WasteCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='dashboard_metrics',
    )
    metric_name = models.CharField(max_length=100)
    metric_value = models.DecimalField(max_digits=14, decimal_places=2)
    unit = models.CharField(max_length=30, default='tons')
    period_start = models.DateField()
    period_end = models.DateField()
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'reports_dashboardanalytics'
        ordering = ['-period_end']
        verbose_name_plural = 'Dashboard analytics'

    def __str__(self):
        scope = self.province.name if self.province else 'National'
        return f'{self.metric_name} - {scope}'


class MonitoringReport(models.Model):
    """Monitoring reports: waste generation, recycling, collection."""

    REPORT_CATEGORIES = [
        ('waste_generation', 'Waste Generation Report'),
        ('recycling', 'Recycling Report'),
        ('collection', 'Collection Report'),
    ]

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='monitoring_reports',
    )
    title = models.CharField(max_length=255)
    report_category = models.CharField(max_length=30, choices=REPORT_CATEGORIES)
    report_date = models.DateField()
    period_start = models.DateField(null=True, blank=True)
    period_end = models.DateField(null=True, blank=True)
    summary = models.TextField()
    total_quantity = models.DecimalField(max_digits=14, decimal_places=2, null=True, blank=True)
    unit = models.CharField(max_length=30, default='tons')
    file_url = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'reports_monitoringreport'
        ordering = ['-report_date']
        verbose_name_plural = 'Monitoring reports'

    def __str__(self):
        return self.title
