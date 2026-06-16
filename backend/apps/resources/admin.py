from django.contrib import admin

from .models import Document


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ('title', 'document_type', 'province', 'published_date', 'is_public')
    list_filter = ('document_type', 'is_public', 'province')
    search_fields = ('title', 'author')
