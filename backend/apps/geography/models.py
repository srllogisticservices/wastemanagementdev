from django.db import models


class Province(models.Model):
    """Top-level geographic unit in the waste management hierarchy."""

    name = models.CharField(max_length=150, unique=True)
    code = models.CharField(max_length=20, unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'geography_province'
        ordering = ['name']

    def __str__(self):
        return self.name


class Ward(models.Model):
    """Administrative ward within a province."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='wards',
    )
    name = models.CharField(max_length=150)
    code = models.CharField(max_length=20)
    population = models.PositiveIntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'geography_ward'
        ordering = ['province', 'name']
        unique_together = [['province', 'code']]

    def __str__(self):
        return f'{self.name} ({self.province.name})'


class GISLocation(models.Model):
    """GIS mapping coordinates for waste management sites."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='gis_locations',
    )
    ward = models.ForeignKey(
        Ward,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='gis_locations',
    )
    location_name = models.CharField(max_length=200)
    location_type = models.CharField(
        max_length=50,
        choices=[
            ('waste_site', 'Waste Site'),
            ('collection_route', 'Collection Route'),
            ('illegal_dumping', 'Illegal Dumping Site'),
            ('recycling_facility', 'Recycling Facility'),
            ('provincial_map', 'Provincial Map'),
            ('environmental_risk', 'Environmental Risk Area'),
            ('collection_point', 'Collection Point'),
            ('disposal_site', 'Disposal Site'),
            ('landfill', 'Landfill'),
            ('other', 'Other'),
        ],
        default='other',
    )
    risk_level = models.CharField(
        max_length=20,
        choices=[
            ('low', 'Low'),
            ('medium', 'Medium'),
            ('high', 'High'),
            ('critical', 'Critical'),
        ],
        blank=True,
    )
    latitude = models.DecimalField(max_digits=10, decimal_places=7)
    longitude = models.DecimalField(max_digits=10, decimal_places=7)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'geography_gislocation'
        ordering = ['province', 'location_name']

    def __str__(self):
        return f'{self.location_name} - {self.province.name}'


class CollectionRoute(models.Model):
    """GIS collection route mapping."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='collection_routes',
    )
    route_name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    waypoints = models.JSONField(default=list, blank=True)
    frequency = models.CharField(max_length=50, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'geography_collectionroute'
        ordering = ['province', 'route_name']

    def __str__(self):
        return f'{self.route_name} ({self.province.name})'
