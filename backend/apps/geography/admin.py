from django.contrib import admin

from .models import CollectionRoute, GISLocation, Province, Ward


@admin.register(Province)
class ProvinceAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'is_active', 'created_at')
    search_fields = ('name', 'code')
    list_filter = ('is_active',)


@admin.register(Ward)
class WardAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'province', 'population')
    search_fields = ('name', 'code')
    list_filter = ('province',)


@admin.register(GISLocation)
class GISLocationAdmin(admin.ModelAdmin):
    list_display = ('location_name', 'province', 'location_type', 'risk_level', 'latitude', 'longitude')
    list_filter = ('province', 'location_type', 'risk_level', 'is_active')
    search_fields = ('location_name',)


@admin.register(CollectionRoute)
class CollectionRouteAdmin(admin.ModelAdmin):
    list_display = ('route_name', 'province', 'frequency', 'is_active')
    list_filter = ('province', 'is_active')
