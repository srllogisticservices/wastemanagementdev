"""Canonical reporting dates for Power BI trend analysis (monthly / quarterly / annual)."""

from rest_framework import serializers

# Primary date field per model used for ECD, provincial, and J-PRISM 3 reporting.
REPORTING_DATE_FIELDS = {
  'WasteCollection': 'collection_date',
  'WasteDisposal': 'disposal_date',
  'RecyclingActivity': 'activity_date',
  'CompostingActivity': 'activity_date',
  'WasteCharacterization': 'study_date',
  'WasteComposition': 'analysis_date',
  'AwarenessEducation': 'event_date',
  'MonitoringActivity': 'monitoring_date',
  'EnforcementActivity': 'activity_date',
  'PublicComplaint': 'reported_date',
  'IllegalDumping': 'discovered_date',
  'EnforcementAction': 'action_date',
  'Inspection': 'inspection_date',
  'ComplianceMonitoring': 'monitoring_date',
  'NoticePenalty': 'issued_date',
  'Project': 'start_date',
  'WasteFacility': 'commissioned_date',
  'WasteDischargeLicence': 'issued_date',
  'PollutionAbatementNotice': 'issued_date',
  'StopWorkNotice': 'issued_date',
  'RegulatoryApplication': 'submitted_date',
  'ComplianceReport': 'submitted_date',
  'PlasticBanPermit': 'issued_date',
  'ComplaintRegistryEntry': 'registered_date',
  'ChemicalManagementRecord': 'record_date',
  'InternationalFrameworkReport': 'submitted_date',
  'TransboundaryMovement': 'movement_date',
  'IllegalWasteTradeRecord': 'investigation_date',
  'WasteSurvey': 'start_date',
  'ChemicalInventory': 'inventory_date',
  'PlasticInventory': 'inventory_date',
}


def get_reporting_date_value(obj):
  """Return the canonical date for trend reporting, or None."""
  field_name = REPORTING_DATE_FIELDS.get(obj.__class__.__name__)
  if not field_name:
    return None
  return getattr(obj, field_name, None)


class ReportingDateSerializerMixin:
  """Expose a consistent reporting_date field on API responses for Power BI."""

  reporting_date = serializers.SerializerMethodField()
  reporting_date_field = None

  def get_reporting_date(self, obj):
    value = get_reporting_date_value(obj)
    return value.isoformat() if value else None

  def validate_reporting_date_required(self, attrs):
    """Ensure the model's canonical date field is present on create/update."""
    field_name = self.reporting_date_field or REPORTING_DATE_FIELDS.get(
      self.Meta.model.__name__
    )
    if not field_name:
      return attrs

    value = attrs.get(field_name)
    if value is None and self.instance is not None:
      value = getattr(self.instance, field_name, None)
    if value is None:
      raise serializers.ValidationError({
        field_name: 'This date is required for ECD and J-PRISM 3 trend reporting.',
      })
    return attrs

  def validate(self, attrs):
    attrs = super().validate(attrs)
    return self.validate_reporting_date_required(attrs)
