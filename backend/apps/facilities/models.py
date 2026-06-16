from django.db import models

from apps.geography.models import GISLocation, Province, Ward


class WasteFacility(models.Model):
    """Waste management facilities across provinces."""

    FACILITY_TYPES = [
        ('landfill', 'Landfill'),
        ('dumpsite', 'Dumpsite'),
        ('transfer_station', 'Transfer Station'),
        ('recycling_center', 'Recycling Center'),
        ('compost_facility', 'Compost Facility'),
        ('collection_point', 'Waste Collection Point'),
    ]

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='facilities',
    )
    ward = models.ForeignKey(
        Ward,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='facilities',
    )
    gis_location = models.ForeignKey(
        GISLocation,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='facilities',
    )
    name = models.CharField(max_length=255)
    facility_type = models.CharField(max_length=30, choices=FACILITY_TYPES)
    capacity_tons = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    operator = models.CharField(max_length=200, blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('operational', 'Operational'),
            ('under_construction', 'Under Construction'),
            ('closed', 'Closed'),
            ('decommissioned', 'Decommissioned'),
        ],
        default='operational',
    )
    description = models.TextField(blank=True)
    commissioned_date = models.DateField(
        help_text='Record date for reporting and trend analysis (Power BI).',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'facilities_wastefacility'
        ordering = ['province', 'name']
        verbose_name_plural = 'Waste facilities'

    def __str__(self):
        return f'{self.name} ({self.get_facility_type_display()})'
