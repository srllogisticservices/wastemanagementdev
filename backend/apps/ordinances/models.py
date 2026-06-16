from django.db import models

from apps.geography.models import Province


class ProvincialOrdinance(models.Model):
    """Provincial waste management ordinances and regulations."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='ordinances',
    )
    title = models.CharField(max_length=255)
    ordinance_number = models.CharField(max_length=50, blank=True)
    description = models.TextField()
    effective_date = models.DateField()
    expiry_date = models.DateField(null=True, blank=True)
    document_url = models.URLField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('draft', 'Draft'),
            ('active', 'Active'),
            ('repealed', 'Repealed'),
        ],
        default='active',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'ordinances_provincialordinance'
        ordering = ['-effective_date']

    def __str__(self):
        return f'{self.title} ({self.province.name})'


class ProvincialStrategy(models.Model):
    """Provincial waste management strategies."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='strategies',
    )
    title = models.CharField(max_length=255)
    description = models.TextField()
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('planned', 'Planned'),
            ('active', 'Active'),
            ('completed', 'Completed'),
        ],
        default='active',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'ordinances_provincialstrategy'
        ordering = ['-start_date']
        verbose_name_plural = 'Provincial strategies'

    def __str__(self):
        return f'{self.title} ({self.province.name})'


class ProvincialActionPlan(models.Model):
    """Provincial action plans linked to strategies."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='action_plans',
    )
    strategy = models.ForeignKey(
        ProvincialStrategy,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='action_plans',
    )
    title = models.CharField(max_length=255)
    description = models.TextField()
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('planned', 'Planned'),
            ('in_progress', 'In Progress'),
            ('completed', 'Completed'),
            ('on_hold', 'On Hold'),
        ],
        default='planned',
    )
    budget_allocated = models.DecimalField(max_digits=14, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'ordinances_provincialactionplan'
        ordering = ['-start_date']

    def __str__(self):
        return f'{self.title} ({self.province.name})'
