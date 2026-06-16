from django.contrib import admin

from .models import (
    ComplianceMonitoring,
    EnforcementAction,
    IllegalDumping,
    Inspection,
    NoticePenalty,
    PublicComplaint,
)


@admin.register(PublicComplaint)
class PublicComplaintAdmin(admin.ModelAdmin):
    list_display = ('reported_date', 'province', 'complaint_type', 'status')
    list_filter = ('province', 'complaint_type', 'status')


@admin.register(IllegalDumping)
class IllegalDumpingAdmin(admin.ModelAdmin):
    list_display = ('site_name', 'province', 'discovered_date', 'status')
    list_filter = ('province', 'status')


@admin.register(EnforcementAction)
class EnforcementActionAdmin(admin.ModelAdmin):
    list_display = ('action_date', 'province', 'action_type', 'violator')
    list_filter = ('province', 'action_type')


@admin.register(Inspection)
class InspectionAdmin(admin.ModelAdmin):
    list_display = ('inspection_date', 'province', 'inspection_type', 'compliance_status')
    list_filter = ('province', 'compliance_status')


@admin.register(ComplianceMonitoring)
class ComplianceMonitoringAdmin(admin.ModelAdmin):
    list_display = ('monitoring_date', 'province', 'requirement', 'compliance_level')
    list_filter = ('province',)


@admin.register(NoticePenalty)
class NoticePenaltyAdmin(admin.ModelAdmin):
    list_display = ('notice_number', 'province', 'notice_type', 'issued_date', 'status')
    list_filter = ('province', 'notice_type', 'status')
