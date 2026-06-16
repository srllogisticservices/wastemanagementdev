from django.contrib import admin

from .models import AwarenessProgram, CollectionProgram, ProvincialWasteProgram, RecyclingProgram


@admin.register(ProvincialWasteProgram)
class ProvincialWasteProgramAdmin(admin.ModelAdmin):
    list_display = ('name', 'province', 'start_date', 'status')
    list_filter = ('province', 'status')


@admin.register(AwarenessProgram)
class AwarenessProgramAdmin(admin.ModelAdmin):
    list_display = ('name', 'province', 'start_date', 'status')
    list_filter = ('province', 'status')


@admin.register(CollectionProgram)
class CollectionProgramAdmin(admin.ModelAdmin):
    list_display = ('name', 'province', 'collection_method', 'status')
    list_filter = ('province', 'collection_method', 'status')


@admin.register(RecyclingProgram)
class RecyclingProgramAdmin(admin.ModelAdmin):
    list_display = ('name', 'province', 'recycling_type', 'status')
    list_filter = ('province', 'recycling_type', 'status')
