from django.contrib import admin

from .models import WasteFacility


@admin.register(WasteFacility)
class WasteFacilityAdmin(admin.ModelAdmin):
    list_display = ('name', 'province', 'facility_type', 'commissioned_date', 'status', 'operator')
    list_filter = ('province', 'facility_type', 'status')
    search_fields = ('name', 'operator')
