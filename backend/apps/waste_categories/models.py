from django.db import models


class WasteCategory(models.Model):
    """Primary waste categories: Solid, Liquid, Healthcare, E-Waste, Hazardous."""

    name = models.CharField(max_length=100, unique=True)
    code = models.CharField(max_length=20, unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'waste_categories_wastecategory'
        ordering = ['name']
        verbose_name_plural = 'Waste categories'

    def __str__(self):
        return self.name


class WasteSubCategory(models.Model):
    """Sub-categories within each waste category."""

    category = models.ForeignKey(
        WasteCategory,
        on_delete=models.CASCADE,
        related_name='subcategories',
    )
    name = models.CharField(max_length=150)
    code = models.CharField(max_length=30)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'waste_categories_wastesubcategory'
        ordering = ['category', 'name']
        unique_together = [['category', 'code']]
        verbose_name_plural = 'Waste sub-categories'

    def __str__(self):
        return f'{self.name} ({self.category.name})'
