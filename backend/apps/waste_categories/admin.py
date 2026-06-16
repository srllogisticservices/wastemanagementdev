from django.contrib import admin

from .models import WasteCategory, WasteSubCategory


class WasteSubCategoryInline(admin.TabularInline):
    model = WasteSubCategory
    extra = 1


@admin.register(WasteCategory)
class WasteCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'is_active')
    search_fields = ('name', 'code')
    inlines = [WasteSubCategoryInline]


@admin.register(WasteSubCategory)
class WasteSubCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'category', 'is_active')
    list_filter = ('category',)
