from django.contrib import admin

from .models import ProvincialActionPlan, ProvincialOrdinance, ProvincialStrategy


@admin.register(ProvincialOrdinance)
class ProvincialOrdinanceAdmin(admin.ModelAdmin):
    list_display = ('title', 'province', 'effective_date', 'status')
    list_filter = ('province', 'status')
    search_fields = ('title', 'ordinance_number')


@admin.register(ProvincialStrategy)
class ProvincialStrategyAdmin(admin.ModelAdmin):
    list_display = ('title', 'province', 'start_date', 'status')
    list_filter = ('province', 'status')


@admin.register(ProvincialActionPlan)
class ProvincialActionPlanAdmin(admin.ModelAdmin):
    list_display = ('title', 'province', 'strategy', 'start_date', 'status')
    list_filter = ('province', 'status')
