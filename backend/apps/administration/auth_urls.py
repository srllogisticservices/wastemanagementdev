from django.urls import path

from .auth_views import auth_me, staff_login, staff_logout, staff_profiles_list
from .provincial_portal_views import provincial_portal

urlpatterns = [
    path('login/', staff_login, name='staff-login'),
    path('logout/', staff_logout, name='staff-logout'),
    path('me/', auth_me, name='auth-me'),
    path('staff-profiles/', staff_profiles_list, name='staff-profiles-list'),
    path('provincial-portal/', provincial_portal, name='provincial-portal'),
]
