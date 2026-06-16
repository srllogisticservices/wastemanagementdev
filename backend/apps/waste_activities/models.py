from django.db import models

from apps.geography.models import GISLocation, Province, Ward
from apps.programs.models import AwarenessProgram, CollectionProgram, RecyclingProgram
from apps.waste_categories.models import WasteCategory, WasteSubCategory


class WasteCollection(models.Model):
    """Records of waste collection activities."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='waste_collections',
    )
    category = models.ForeignKey(
        WasteCategory,
        on_delete=models.PROTECT,
        related_name='collections',
    )
    sub_category = models.ForeignKey(
        WasteSubCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='collections',
    )
    collection_program = models.ForeignKey(
        CollectionProgram,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='collections',
    )
    gis_location = models.ForeignKey(
        GISLocation,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='collections',
    )
    collection_date = models.DateField()
    quantity_tons = models.DecimalField(max_digits=12, decimal_places=3)
    location_description = models.CharField(max_length=255, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'waste_activities_wastecollection'
        ordering = ['-collection_date']

    def __str__(self):
        return f'Collection {self.collection_date} - {self.province.name}'


class WasteDisposal(models.Model):
    """Records of waste disposal activities."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='waste_disposals',
    )
    category = models.ForeignKey(
        WasteCategory,
        on_delete=models.PROTECT,
        related_name='disposals',
    )
    sub_category = models.ForeignKey(
        WasteSubCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='disposals',
    )
    gis_location = models.ForeignKey(
        GISLocation,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='disposals',
    )
    disposal_date = models.DateField()
    quantity_tons = models.DecimalField(max_digits=12, decimal_places=3)
    disposal_method = models.CharField(
        max_length=50,
        choices=[
            ('landfill', 'Landfill'),
            ('incineration', 'Incineration'),
            ('composting', 'Composting'),
            ('treatment', 'Treatment'),
            ('other', 'Other'),
        ],
        default='landfill',
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'waste_activities_wastedisposal'
        ordering = ['-disposal_date']

    def __str__(self):
        return f'Disposal {self.disposal_date} - {self.province.name}'


class RecyclingActivity(models.Model):
    """Records of recycling activities."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='recycling_activities',
    )
    category = models.ForeignKey(
        WasteCategory,
        on_delete=models.PROTECT,
        related_name='recycling_activities',
    )
    sub_category = models.ForeignKey(
        WasteSubCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='recycling_activities',
    )
    recycling_program = models.ForeignKey(
        RecyclingProgram,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='activities',
    )
    activity_date = models.DateField()
    quantity_tons = models.DecimalField(max_digits=12, decimal_places=3)
    material_recovered = models.CharField(max_length=200, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'waste_activities_recyclingactivity'
        ordering = ['-activity_date']
        verbose_name_plural = 'Recycling activities'

    def __str__(self):
        return f'Recycling {self.activity_date} - {self.province.name}'


class WasteComposition(models.Model):
    """Waste composition analysis records."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='waste_compositions',
    )
    category = models.ForeignKey(
        WasteCategory,
        on_delete=models.PROTECT,
        related_name='compositions',
    )
    ward = models.ForeignKey(
        Ward,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='waste_compositions',
    )
    analysis_date = models.DateField()
    organic_percent = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    plastic_percent = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    paper_percent = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    metal_percent = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    glass_percent = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    other_percent = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    sample_size_kg = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'waste_activities_wastecomposition'
        ordering = ['-analysis_date']

    def __str__(self):
        return f'Composition {self.analysis_date} - {self.province.name}'


class AwarenessEducation(models.Model):
    """Awareness and education activity records."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='awareness_activities',
    )
    awareness_program = models.ForeignKey(
        AwarenessProgram,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='activities',
    )
    event_date = models.DateField()
    topic = models.CharField(max_length=255)
    participants_count = models.PositiveIntegerField(default=0)
    venue = models.CharField(max_length=255, blank=True)
    facilitator = models.CharField(max_length=150, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'waste_activities_awarenesseducation'
        ordering = ['-event_date']
        verbose_name_plural = 'Awareness & education activities'

    def __str__(self):
        return f'{self.topic} - {self.event_date}'


class CompostingActivity(models.Model):
    """Composting activity records."""

    province = models.ForeignKey(Province, on_delete=models.CASCADE, related_name='composting_activities')
    category = models.ForeignKey(WasteCategory, on_delete=models.PROTECT, related_name='composting_activities')
    activity_date = models.DateField()
    quantity_tons = models.DecimalField(max_digits=12, decimal_places=3)
    compost_type = models.CharField(max_length=100, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'waste_activities_compostingactivity'
        ordering = ['-activity_date']
        verbose_name_plural = 'Composting activities'

    def __str__(self):
        return f'Composting {self.activity_date} - {self.province.name}'


class WasteCharacterization(models.Model):
    """Waste characterization study records."""

    province = models.ForeignKey(Province, on_delete=models.CASCADE, related_name='characterizations')
    category = models.ForeignKey(WasteCategory, on_delete=models.PROTECT, related_name='characterizations')
    study_date = models.DateField()
    study_location = models.CharField(max_length=255, blank=True)
    findings = models.TextField()
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'waste_activities_wastecharacterization'
        ordering = ['-study_date']
        verbose_name_plural = 'Waste characterizations'

    def __str__(self):
        return f'Characterization {self.study_date} - {self.province.name}'


class MonitoringActivity(models.Model):
    """Environmental and operational monitoring records."""

    province = models.ForeignKey(Province, on_delete=models.CASCADE, related_name='monitoring_activities')
    monitoring_date = models.DateField()
    monitoring_type = models.CharField(
        max_length=50,
        choices=[
            ('air_quality', 'Air Quality'),
            ('water_quality', 'Water Quality'),
            ('site_condition', 'Site Condition'),
            ('operational', 'Operational'),
        ],
        default='operational',
    )
    parameter = models.CharField(max_length=150)
    measured_value = models.CharField(max_length=100)
    compliance_status = models.CharField(
        max_length=20,
        choices=[('compliant', 'Compliant'), ('non_compliant', 'Non-Compliant'), ('pending', 'Pending')],
        default='pending',
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'waste_activities_monitoringactivity'
        ordering = ['-monitoring_date']
        verbose_name_plural = 'Monitoring activities'

    def __str__(self):
        return f'{self.parameter} - {self.monitoring_date}'


class EnforcementActivity(models.Model):
    """Waste management enforcement activity records."""

    province = models.ForeignKey(Province, on_delete=models.CASCADE, related_name='enforcement_activities')
    activity_date = models.DateField()
    activity_type = models.CharField(max_length=100)
    description = models.TextField()
    outcome = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'waste_activities_enforcementactivity'
        ordering = ['-activity_date']
        verbose_name_plural = 'Enforcement activities'

    def __str__(self):
        return f'Enforcement {self.activity_date} - {self.province.name}'
