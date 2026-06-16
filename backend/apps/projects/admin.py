from django.contrib import admin

from .models import Project, ProjectStatusComment


class ProjectStatusCommentInline(admin.TabularInline):
    model = ProjectStatusComment
    extra = 0
    readonly_fields = ('author', 'status_at_comment', 'created_at')


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('name', 'project_type', 'province', 'status', 'start_date')
    list_filter = ('project_type', 'status', 'province')
    inlines = [ProjectStatusCommentInline]


@admin.register(ProjectStatusComment)
class ProjectStatusCommentAdmin(admin.ModelAdmin):
    list_display = ('project', 'author', 'status_at_comment', 'created_at')
    list_filter = ('status_at_comment',)
