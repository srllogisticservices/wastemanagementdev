from django.db import models

from apps.geography.models import Province


class ProvincialWasteProgram(models.Model):
    """Parent program grouping awareness, collection, and recycling initiatives."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='waste_programs',
    )
    name = models.CharField(max_length=255)
    description = models.TextField()
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('planned', 'Planned'),
            ('active', 'Active'),
            ('completed', 'Completed'),
            ('suspended', 'Suspended'),
        ],
        default='active',
    )
    budget = models.DecimalField(max_digits=14, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'programs_provincialwasteprogram'
        ordering = ['-start_date']

    def __str__(self):
        return f'{self.name} ({self.province.name})'


class AwarenessProgram(models.Model):
    """Provincial awareness and education programs."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='awareness_programs',
    )
    waste_program = models.ForeignKey(
        ProvincialWasteProgram,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='awareness_programs',
    )
    name = models.CharField(max_length=255)
    description = models.TextField()
    target_audience = models.CharField(max_length=200, blank=True)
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
        db_table = 'programs_awarenessprogram'
        ordering = ['-start_date']

    def __str__(self):
        return f'{self.name} ({self.province.name})'


class CollectionProgram(models.Model):
    """Provincial waste collection programs."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='collection_programs',
    )
    waste_program = models.ForeignKey(
        ProvincialWasteProgram,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='collection_programs',
    )
    name = models.CharField(max_length=255)
    description = models.TextField()
    collection_method = models.CharField(
        max_length=50,
        choices=[
            ('door_to_door', 'Door to Door'),
            ('curbside', 'Curbside'),
            ('drop_off', 'Drop-off Point'),
            ('community', 'Community Collection'),
            ('other', 'Other'),
        ],
        default='curbside',
    )
    frequency = models.CharField(max_length=50, blank=True)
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
        db_table = 'programs_collectionprogram'
        ordering = ['-start_date']

    def __str__(self):
        return f'{self.name} ({self.province.name})'


class RecyclingProgram(models.Model):
    """Provincial recycling programs."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='recycling_programs',
    )
    waste_program = models.ForeignKey(
        ProvincialWasteProgram,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='recycling_programs',
    )
    name = models.CharField(max_length=255)
    description = models.TextField()
    recycling_type = models.CharField(
        max_length=50,
        choices=[
            ('plastic', 'Plastic'),
            ('paper', 'Paper'),
            ('metal', 'Metal'),
            ('glass', 'Glass'),
            ('organic', 'Organic'),
            ('e_waste', 'E-Waste'),
            ('mixed', 'Mixed'),
        ],
        default='mixed',
    )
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
        db_table = 'programs_recyclingprogram'
        ordering = ['-start_date']

    def __str__(self):
        return f'{self.name} ({self.province.name})'
