from django.contrib import admin

from .models import (
    AwarenessEducation,
    CompostingActivity,
    EnforcementActivity,
    MonitoringActivity,
    RecyclingActivity,
    WasteCharacterization,
    WasteCollection,
    WasteComposition,
    WasteDisposal,
)


@admin.register(WasteCollection)
class WasteCollectionAdmin(admin.ModelAdmin):
    list_display = ('collection_date', 'province', 'category', 'quantity_tons')
    list_filter = ('province', 'category')


@admin.register(WasteDisposal)
class WasteDisposalAdmin(admin.ModelAdmin):
    list_display = ('disposal_date', 'province', 'category', 'disposal_method', 'quantity_tons')
    list_filter = ('province', 'disposal_method')


@admin.register(RecyclingActivity)
class RecyclingActivityAdmin(admin.ModelAdmin):
    list_display = ('activity_date', 'province', 'category', 'quantity_tons')
    list_filter = ('province', 'category')


@admin.register(WasteComposition)
class WasteCompositionAdmin(admin.ModelAdmin):
    list_display = ('analysis_date', 'province', 'category')
    list_filter = ('province', 'category')


@admin.register(AwarenessEducation)
class AwarenessEducationAdmin(admin.ModelAdmin):
    list_display = ('event_date', 'topic', 'province', 'participants_count')
    list_filter = ('province',)


@admin.register(CompostingActivity)
class CompostingActivityAdmin(admin.ModelAdmin):
    list_display = ('activity_date', 'province', 'quantity_tons')
    list_filter = ('province',)


@admin.register(WasteCharacterization)
class WasteCharacterizationAdmin(admin.ModelAdmin):
    list_display = ('study_date', 'province', 'category')
    list_filter = ('province',)


@admin.register(MonitoringActivity)
class MonitoringActivityAdmin(admin.ModelAdmin):
    list_display = ('monitoring_date', 'province', 'parameter', 'compliance_status')
    list_filter = ('province', 'monitoring_type')


@admin.register(EnforcementActivity)
class EnforcementActivityAdmin(admin.ModelAdmin):
    list_display = ('activity_date', 'province', 'activity_type')
    list_filter = ('province',)
