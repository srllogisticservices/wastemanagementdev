from django.contrib import admin

from .models import (
    ChemicalInventory,
    ChemicalManagementRecord,
    ComplaintRegistryEntry,
    ComplianceReport,
    IllegalWasteTradeRecord,
    InternationalFrameworkReport,
    PlasticBanPermit,
    PlasticInventory,
    PollutionAbatementNotice,
    RegulatoryApplication,
    StopWorkNotice,
    TransboundaryMovement,
    WasteDischargeLicence,
    WasteSurvey,
)

admin.site.register(WasteDischargeLicence)
admin.site.register(PollutionAbatementNotice)
admin.site.register(StopWorkNotice)
admin.site.register(RegulatoryApplication)
admin.site.register(ComplianceReport)
admin.site.register(PlasticBanPermit)
admin.site.register(ComplaintRegistryEntry)
admin.site.register(ChemicalManagementRecord)
admin.site.register(InternationalFrameworkReport)
admin.site.register(TransboundaryMovement)
admin.site.register(IllegalWasteTradeRecord)
admin.site.register(WasteSurvey)
admin.site.register(ChemicalInventory)
admin.site.register(PlasticInventory)
