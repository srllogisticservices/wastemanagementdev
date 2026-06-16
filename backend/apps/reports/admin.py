from django.contrib import admin

from .models import DashboardAnalytics, MonitoringReport, NationalReports, ProvincialReports


@admin.register(ProvincialReports)
class ProvincialReportsAdmin(admin.ModelAdmin):
    list_display = ('title', 'province', 'report_type', 'report_date')
    list_filter = ('province', 'report_type')


@admin.register(NationalReports)
class NationalReportsAdmin(admin.ModelAdmin):
    list_display = ('title', 'report_type', 'report_date')
    list_filter = ('report_type',)


@admin.register(DashboardAnalytics)
class DashboardAnalyticsAdmin(admin.ModelAdmin):
    list_display = ('metric_name', 'metric_value', 'unit', 'province', 'period_end')
    list_filter = ('province', 'metric_name')


@admin.register(MonitoringReport)
class MonitoringReportAdmin(admin.ModelAdmin):
    list_display = ('title', 'report_category', 'province', 'report_date')
    list_filter = ('report_category', 'province')
