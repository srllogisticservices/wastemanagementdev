from django.urls import path

from .views import global_search, search_filters

urlpatterns = [
    path('', global_search, name='global-search'),
    path('filters/', search_filters, name='search-filters'),
]
