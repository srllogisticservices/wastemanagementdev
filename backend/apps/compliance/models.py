from django.db import models

from apps.complaints.models import PublicComplaint
from apps.geography.models import Province, Ward


class ComplianceRecordDocument(models.Model):
    """Optional scanned document or external link attached to a compliance record."""

    scan_file = models.FileField(
        upload_to='compliance/%Y/%m/',
        blank=True,
        null=True,
    )
    external_url = models.URLField(blank=True)

    class Meta:
        abstract = True


class WasteDischargeLicence(ComplianceRecordDocument):
    """Waste discharge licences issued by ECD."""

    province = models.ForeignKey(
        Province, on_delete=models.CASCADE, related_name='discharge_licences',
    )
    licence_number = models.CharField(max_length=50, unique=True)
    holder_name = models.CharField(max_length=255)
    discharge_location = models.CharField(max_length=255)
    waste_type = models.CharField(max_length=200, blank=True)
    issued_date = models.DateField()
    expiry_date = models.DateField(null=True, blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('active', 'Active'),
            ('expired', 'Expired'),
            ('suspended', 'Suspended'),
            ('revoked', 'Revoked'),
        ],
        default='active',
    )
    conditions = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'compliance_wastedischargelicence'
        ordering = ['-issued_date']
        verbose_name = 'Waste discharge licence'

    def __str__(self):
        return f'{self.licence_number} — {self.holder_name}'


class PollutionAbatementNotice(ComplianceRecordDocument):
    """Pollution abatement notices issued to violators."""

    province = models.ForeignKey(
        Province, on_delete=models.CASCADE, related_name='pollution_abatement_notices',
    )
    notice_number = models.CharField(max_length=50, unique=True)
    recipient = models.CharField(max_length=255)
    issued_date = models.DateField()
    compliance_deadline = models.DateField(null=True, blank=True)
    pollution_type = models.CharField(max_length=200, blank=True)
    description = models.TextField()
    status = models.CharField(
        max_length=20,
        choices=[
            ('issued', 'Issued'),
            ('complied', 'Complied'),
            ('overdue', 'Overdue'),
            ('escalated', 'Escalated'),
        ],
        default='issued',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'compliance_pollutionabatementnotice'
        ordering = ['-issued_date']

    def __str__(self):
        return f'{self.notice_number} — {self.recipient}'


class StopWorkNotice(ComplianceRecordDocument):
    """Stop work notices for non-compliant waste operations."""

    province = models.ForeignKey(
        Province, on_delete=models.CASCADE, related_name='stop_work_notices',
    )
    notice_number = models.CharField(max_length=50, unique=True)
    recipient = models.CharField(max_length=255)
    site_location = models.CharField(max_length=255)
    issued_date = models.DateField()
    lifted_date = models.DateField(null=True, blank=True)
    reason = models.TextField()
    status = models.CharField(
        max_length=20,
        choices=[
            ('active', 'Active'),
            ('lifted', 'Lifted'),
            ('extended', 'Extended'),
        ],
        default='active',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'compliance_stopworknotice'
        ordering = ['-issued_date']

    def __str__(self):
        return f'{self.notice_number} — {self.recipient}'


class RegulatoryApplication(ComplianceRecordDocument):
    """Licence, permit, and regulatory applications."""

    APPLICATION_TYPES = [
        ('discharge_licence', 'Waste Discharge Licence'),
        ('plastic_ban_permit', 'Plastic Ban Permit'),
        ('import_permit', 'Import Permit'),
        ('facility_registration', 'Facility Registration'),
        ('other', 'Other'),
    ]

    province = models.ForeignKey(
        Province, on_delete=models.CASCADE, related_name='regulatory_applications',
    )
    application_number = models.CharField(max_length=50, unique=True)
    application_type = models.CharField(max_length=30, choices=APPLICATION_TYPES)
    applicant_name = models.CharField(max_length=255)
    submitted_date = models.DateField()
    description = models.TextField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('submitted', 'Submitted'),
            ('under_review', 'Under Review'),
            ('approved', 'Approved'),
            ('rejected', 'Rejected'),
            ('withdrawn', 'Withdrawn'),
        ],
        default='submitted',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'compliance_regulatoryapplication'
        ordering = ['-submitted_date']

    def __str__(self):
        return f'{self.application_number} — {self.applicant_name}'


class ComplianceReport(ComplianceRecordDocument):
    """Regulatory and compliance reports."""

    REPORT_TYPES = [
        ('annual', 'Annual Report'),
        ('quarterly', 'Quarterly Report'),
        ('incident', 'Incident Report'),
        ('audit', 'Audit Report'),
        ('monitoring', 'Monitoring Report'),
        ('other', 'Other'),
    ]

    province = models.ForeignKey(
        Province, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='compliance_reports',
    )
    title = models.CharField(max_length=255)
    report_type = models.CharField(max_length=30, choices=REPORT_TYPES)
    reporting_period = models.CharField(max_length=100, blank=True)
    author = models.CharField(max_length=200, blank=True)
    submitted_date = models.DateField()
    summary = models.TextField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('draft', 'Draft'),
            ('submitted', 'Submitted'),
            ('published', 'Published'),
            ('archived', 'Archived'),
        ],
        default='submitted',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'compliance_compliancereport'
        ordering = ['-submitted_date']

    def __str__(self):
        return self.title


class PlasticBanPermit(ComplianceRecordDocument):
    """Permits under the national plastic ban framework."""

    province = models.ForeignKey(
        Province, on_delete=models.CASCADE, related_name='plastic_ban_permits',
    )
    permit_number = models.CharField(max_length=50, unique=True)
    holder_name = models.CharField(max_length=255)
    plastic_type = models.CharField(max_length=200)
    purpose = models.TextField(blank=True)
    issued_date = models.DateField()
    expiry_date = models.DateField(null=True, blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('active', 'Active'),
            ('expired', 'Expired'),
            ('revoked', 'Revoked'),
        ],
        default='active',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'compliance_plasticbanpermit'
        ordering = ['-issued_date']

    def __str__(self):
        return f'{self.permit_number} — {self.holder_name}'


class ComplaintRegistryEntry(ComplianceRecordDocument):
    """Formal complaint registry — links to public complaints where applicable."""

    province = models.ForeignKey(
        Province, on_delete=models.CASCADE, related_name='complaint_registry_entries',
    )
    registry_number = models.CharField(max_length=50, unique=True)
    complaint = models.ForeignKey(
        PublicComplaint, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='registry_entries',
    )
    complainant_name = models.CharField(max_length=200, blank=True)
    subject = models.CharField(max_length=255)
    registered_date = models.DateField()
    category = models.CharField(max_length=100, blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('open', 'Open'),
            ('investigating', 'Investigating'),
            ('resolved', 'Resolved'),
            ('closed', 'Closed'),
        ],
        default='open',
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'compliance_complaintregistryentry'
        ordering = ['-registered_date']
        verbose_name_plural = 'Complaint registry entries'

    def __str__(self):
        return f'{self.registry_number} — {self.subject}'


class ChemicalManagementRecord(ComplianceRecordDocument):
    """Chemical management and handling records."""

    province = models.ForeignKey(
        Province, on_delete=models.CASCADE, related_name='chemical_management_records',
    )
    record_reference = models.CharField(max_length=50, unique=True)
    chemical_name = models.CharField(max_length=255)
    cas_number = models.CharField(max_length=50, blank=True)
    quantity = models.DecimalField(max_digits=14, decimal_places=3, null=True, blank=True)
    unit = models.CharField(max_length=30, blank=True, default='kg')
    storage_location = models.CharField(max_length=255, blank=True)
    handler_name = models.CharField(max_length=200, blank=True)
    record_date = models.DateField()
    management_action = models.CharField(max_length=200, blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('active', 'Active'),
            ('disposed', 'Disposed'),
            ('transferred', 'Transferred'),
            ('archived', 'Archived'),
        ],
        default='active',
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'compliance_chemicalmanagementrecord'
        ordering = ['-record_date']

    def __str__(self):
        return f'{self.record_reference} — {self.chemical_name}'


class InternationalFrameworkReport(ComplianceRecordDocument):
    """International legal frameworks & obligations — national reports."""

    FRAMEWORKS = [
        ('basel', 'Basel Convention'),
        ('stockholm', 'Stockholm Convention'),
        ('rotterdam', 'Rotterdam Convention'),
        ('minamata', 'Minamata Convention'),
        ('paris', 'Paris Agreement'),
        ('other', 'Other International Framework'),
    ]

    framework = models.CharField(max_length=30, choices=FRAMEWORKS)
    title = models.CharField(max_length=255)
    report_year = models.PositiveIntegerField()
    submitted_date = models.DateField()
    obligation_summary = models.TextField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('draft', 'Draft'),
            ('submitted', 'Submitted to Secretariat'),
            ('acknowledged', 'Acknowledged'),
        ],
        default='submitted',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'compliance_internationalframeworkreport'
        ordering = ['-report_year', '-submitted_date']

    def __str__(self):
        return f'{self.get_framework_display()} — {self.title} ({self.report_year})'


class TransboundaryMovement(ComplianceRecordDocument):
    """Transboundary movement of hazardous waste — notifications and movements."""

    notification_number = models.CharField(max_length=50, unique=True)
    origin_country = models.CharField(max_length=100)
    destination_country = models.CharField(max_length=100)
    waste_description = models.CharField(max_length=255)
    waste_code = models.CharField(max_length=50, blank=True)
    quantity_tons = models.DecimalField(max_digits=12, decimal_places=3, null=True, blank=True)
    movement_date = models.DateField()
    movement_type = models.CharField(
        max_length=20,
        choices=[
            ('import', 'Import'),
            ('export', 'Export'),
            ('transit', 'Transit'),
        ],
        default='import',
    )
    status = models.CharField(
        max_length=20,
        choices=[
            ('notified', 'Notified'),
            ('approved', 'Approved'),
            ('in_transit', 'In Transit'),
            ('completed', 'Completed'),
            ('rejected', 'Rejected'),
        ],
        default='notified',
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'compliance_transboundarymovement'
        ordering = ['-movement_date']

    def __str__(self):
        return f'{self.notification_number} — {self.waste_description}'


class IllegalWasteTradeRecord(ComplianceRecordDocument):
    """Illegal waste trade investigations and cases."""

    case_reference = models.CharField(max_length=50, unique=True)
    title = models.CharField(max_length=255)
    origin_country = models.CharField(max_length=100, blank=True)
    destination_country = models.CharField(max_length=100, blank=True)
    waste_type = models.CharField(max_length=200, blank=True)
    investigation_date = models.DateField()
    description = models.TextField()
    status = models.CharField(
        max_length=20,
        choices=[
            ('reported', 'Reported'),
            ('investigating', 'Investigating'),
            ('prosecuted', 'Prosecuted'),
            ('closed', 'Closed'),
        ],
        default='reported',
    )
    outcome = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'compliance_illegalwastetraderecord'
        ordering = ['-investigation_date']

    def __str__(self):
        return f'{self.case_reference} — {self.title}'


class WasteSurvey(ComplianceRecordDocument):
    """Waste surveys and data collection exercises."""

    SURVEY_TYPES = [
        ('generation', 'Waste Generation Survey'),
        ('composition', 'Waste Composition Survey'),
        ('household', 'Household Survey'),
        ('commercial', 'Commercial Survey'),
        ('marine_litter', 'Marine Litter Survey'),
        ('other', 'Other'),
    ]

    province = models.ForeignKey(
        Province, on_delete=models.CASCADE, related_name='waste_surveys',
    )
    ward = models.ForeignKey(
        Ward, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='waste_surveys',
    )
    survey_name = models.CharField(max_length=255)
    survey_type = models.CharField(max_length=30, choices=SURVEY_TYPES)
    location = models.CharField(max_length=255, blank=True)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    methodology = models.TextField(blank=True)
    lead_agency = models.CharField(max_length=200, blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('planned', 'Planned'),
            ('in_progress', 'In Progress'),
            ('completed', 'Completed'),
            ('published', 'Published'),
        ],
        default='planned',
    )
    findings_summary = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'compliance_wastesurvey'
        ordering = ['-start_date']

    def __str__(self):
        return self.survey_name


class ChemicalInventory(ComplianceRecordDocument):
    """National / provincial chemical inventory records."""

    province = models.ForeignKey(
        Province, on_delete=models.CASCADE, related_name='chemical_inventories',
    )
    inventory_date = models.DateField()
    chemical_name = models.CharField(max_length=255)
    cas_number = models.CharField(max_length=50, blank=True)
    quantity_kg = models.DecimalField(max_digits=14, decimal_places=3, null=True, blank=True)
    storage_location = models.CharField(max_length=255, blank=True)
    facility_name = models.CharField(max_length=255, blank=True)
    hazard_class = models.CharField(max_length=100, blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('in_stock', 'In Stock'),
            ('low', 'Low Stock'),
            ('depleted', 'Depleted'),
        ],
        default='in_stock',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'compliance_chemicalinventory'
        ordering = ['-inventory_date', 'chemical_name']
        verbose_name_plural = 'Chemical inventories'

    def __str__(self):
        return f'{self.chemical_name} — {self.inventory_date}'


class PlasticInventory(ComplianceRecordDocument):
    """Plastic inventory and stock records."""

    province = models.ForeignKey(
        Province, on_delete=models.CASCADE, related_name='plastic_inventories',
    )
    inventory_date = models.DateField()
    plastic_type = models.CharField(max_length=200)
    quantity_kg = models.DecimalField(max_digits=14, decimal_places=3, null=True, blank=True)
    source = models.CharField(max_length=200, blank=True)
    storage_location = models.CharField(max_length=255, blank=True)
    ban_status = models.CharField(
        max_length=20,
        choices=[
            ('banned', 'Banned'),
            ('permitted', 'Permitted'),
            ('exempt', 'Exempt'),
            ('legacy_stock', 'Legacy Stock'),
        ],
        default='legacy_stock',
    )
    status = models.CharField(
        max_length=20,
        choices=[
            ('in_stock', 'In Stock'),
            ('recycled', 'Recycled'),
            ('disposed', 'Disposed'),
        ],
        default='in_stock',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'compliance_plasticinventory'
        ordering = ['-inventory_date', 'plastic_type']
        verbose_name_plural = 'Plastic inventories'

    def __str__(self):
        return f'{self.plastic_type} — {self.inventory_date}'
