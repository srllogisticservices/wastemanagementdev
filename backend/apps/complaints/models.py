from django.db import models

from apps.geography.models import GISLocation, Province, Ward


class PublicComplaint(models.Model):
    """Public complaints related to waste management."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='complaints',
    )
    ward = models.ForeignKey(
        Ward,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='complaints',
    )
    complainant_name = models.CharField(max_length=200, blank=True)
    complaint_type = models.CharField(
        max_length=50,
        choices=[
            ('illegal_dumping', 'Illegal Dumping'),
            ('odour', 'Odour / Nuisance'),
            ('collection_failure', 'Collection Failure'),
            ('facility', 'Facility Issue'),
            ('other', 'Other'),
        ],
        default='other',
    )
    description = models.TextField()
    reported_date = models.DateField()
    status = models.CharField(
        max_length=20,
        choices=[
            ('received', 'Received'),
            ('investigating', 'Investigating'),
            ('resolved', 'Resolved'),
            ('closed', 'Closed'),
        ],
        default='received',
    )
    resolution_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'complaints_publiccomplaint'
        ordering = ['-reported_date']

    def __str__(self):
        return f'Complaint {self.reported_date} - {self.province.name}'


class IllegalDumping(models.Model):
    """Illegal dumping site records."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='illegal_dumping_sites',
    )
    gis_location = models.ForeignKey(
        GISLocation,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='illegal_dumping',
    )
    site_name = models.CharField(max_length=255)
    discovered_date = models.DateField()
    waste_types = models.CharField(max_length=255, blank=True)
    estimated_volume = models.CharField(max_length=100, blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('active', 'Active'),
            ('remediated', 'Remediated'),
            ('monitoring', 'Under Monitoring'),
        ],
        default='active',
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'complaints_illegaldumping'
        ordering = ['-discovered_date']
        verbose_name_plural = 'Illegal dumping sites'

    def __str__(self):
        return self.site_name


class EnforcementAction(models.Model):
    """Enforcement actions taken for waste violations."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='enforcement_actions',
    )
    complaint = models.ForeignKey(
        PublicComplaint,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='enforcement_actions',
    )
    action_type = models.CharField(
        max_length=50,
        choices=[
            ('warning', 'Warning'),
            ('notice', 'Notice'),
            ('fine', 'Fine'),
            ('prosecution', 'Prosecution'),
            ('cleanup_order', 'Cleanup Order'),
        ],
        default='warning',
    )
    action_date = models.DateField()
    violator = models.CharField(max_length=200, blank=True)
    description = models.TextField()
    outcome = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'complaints_enforcementaction'
        ordering = ['-action_date']

    def __str__(self):
        return f'{self.get_action_type_display()} - {self.action_date}'


class Inspection(models.Model):
    """Facility and site inspection records."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='inspections',
    )
    inspection_type = models.CharField(
        max_length=50,
        choices=[
            ('facility', 'Facility Inspection'),
            ('illegal_dumping', 'Illegal Dumping Inspection'),
            ('compliance', 'Compliance Inspection'),
            ('routine', 'Routine Inspection'),
        ],
        default='routine',
    )
    inspection_date = models.DateField()
    inspector = models.CharField(max_length=200)
    findings = models.TextField()
    compliance_status = models.CharField(
        max_length=20,
        choices=[
            ('compliant', 'Compliant'),
            ('non_compliant', 'Non-Compliant'),
            ('partial', 'Partially Compliant'),
        ],
        default='compliant',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'complaints_inspection'
        ordering = ['-inspection_date']

    def __str__(self):
        return f'Inspection {self.inspection_date} - {self.province.name}'


class ComplianceMonitoring(models.Model):
    """Ongoing compliance monitoring records."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='compliance_records',
    )
    monitoring_date = models.DateField()
    requirement = models.CharField(max_length=255)
    compliance_level = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'complaints_compliancemonitoring'
        ordering = ['-monitoring_date']
        verbose_name_plural = 'Compliance monitoring'

    def __str__(self):
        return f'{self.requirement} - {self.monitoring_date}'


class NoticePenalty(models.Model):
    """Notices and penalties issued."""

    province = models.ForeignKey(
        Province,
        on_delete=models.CASCADE,
        related_name='notices_penalties',
    )
    enforcement_action = models.ForeignKey(
        EnforcementAction,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='notices',
    )
    notice_number = models.CharField(max_length=50)
    notice_type = models.CharField(
        max_length=30,
        choices=[
            ('notice', 'Notice'),
            ('penalty', 'Penalty'),
            ('final_warning', 'Final Warning'),
        ],
        default='notice',
    )
    issued_date = models.DateField()
    recipient = models.CharField(max_length=200)
    amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    description = models.TextField()
    status = models.CharField(
        max_length=20,
        choices=[
            ('issued', 'Issued'),
            ('paid', 'Paid'),
            ('appealed', 'Appealed'),
            ('waived', 'Waived'),
        ],
        default='issued',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'complaints_noticepenalty'
        ordering = ['-issued_date']
        verbose_name_plural = 'Notices & penalties'

    def __str__(self):
        return f'{self.notice_number} - {self.recipient}'
