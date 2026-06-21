from django.contrib import admin
from django.conf import settings
from django.urls import include, path
from django.conf.urls.static import static

from config import views

urlpatterns = [
    path('', views.api_root),
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.administration.auth_urls')),
    path('api/geography/', include('apps.geography.urls')),
    path('api/ordinances/', include('apps.ordinances.urls')),
    path('api/programs/', include('apps.programs.urls')),
    path('api/waste-categories/', include('apps.waste_categories.urls')),
    path('api/waste-activities/', include('apps.waste_activities.urls')),
    path('api/reports/', include('apps.reports.urls')),
    path('api/audit/', include('apps.audit.urls')),
    path('api/facilities/', include('apps.facilities.urls')),
    path('api/projects/', include('apps.projects.urls')),
    path('api/complaints/', include('apps.complaints.urls')),
    path('api/resources/', include('apps.resources.urls')),
    path('api/administration/', include('apps.administration.urls')),
    path('api/compliance/', include('apps.compliance.urls')),
    path('api/search/', include('apps.search.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
