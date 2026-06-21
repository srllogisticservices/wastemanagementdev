from django.core.management.base import BaseCommand
from django.contrib.auth.models import Group, User

from apps.geography.models import Province
from apps.administration.models import PortalPermission, PortalRole, StaffProfile

PERMISSIONS = [
    ('dashboard.view', 'View Dashboard', 'dashboard'),
    ('provinces.view', 'View Provinces', 'provinces'),
    ('provinces.manage', 'Manage Provinces', 'provinces'),
    ('categories.view', 'View Waste Categories', 'categories'),
    ('categories.manage', 'Manage Waste Categories', 'categories'),
    ('activities.view', 'View Waste Activities', 'activities'),
    ('activities.manage', 'Manage Waste Activities', 'activities'),
    ('facilities.view', 'View Waste Facilities', 'facilities'),
    ('facilities.manage', 'Manage Waste Facilities', 'facilities'),
    ('gis.view', 'View GIS Mapping', 'gis'),
    ('gis.manage', 'Manage GIS Mapping', 'gis'),
    ('projects.view', 'View Projects', 'projects'),
    ('projects.manage', 'Manage Projects', 'projects'),
    ('monitoring.view', 'View Monitoring & Reports', 'monitoring'),
    ('monitoring.manage', 'Manage Monitoring & Reports', 'monitoring'),
    ('complaints.view', 'View Complaints & Enforcement', 'complaints'),
    ('complaints.manage', 'Manage Complaints & Enforcement', 'complaints'),
    ('resources.view', 'View Resources & Documents', 'resources'),
    ('resources.manage', 'Manage Resources & Documents', 'resources'),
    ('administration.view', 'View Administration', 'administration'),
    ('administration.manage', 'Manage Administration', 'administration'),
    ('data_import_export.view', 'View Data Import/Export', 'data_import_export'),
    ('data_import_export.submit', 'Submit Data Import/Export', 'data_import_export'),
    ('data_import_export.approve', 'Approve Data Import/Export', 'data_import_export'),
    ('staff.view', 'View Staff Profiles', 'staff'),
    ('staff.manage', 'Manage Staff Profiles', 'staff'),
    ('roles.view', 'View Roles & Permissions', 'roles'),
    ('roles.manage', 'Manage Roles & Permissions', 'roles'),
    ('provincial_portal.view', 'View Provincial Portal', 'provincial_portal'),
    ('provincial_portal.manage', 'Manage Provincial Portal Forms', 'provincial_portal'),
    ('ordinances.view', 'View Provincial Ordinances', 'ordinances'),
    ('ordinances.manage', 'Manage Provincial Ordinances', 'ordinances'),
    ('programs.view', 'View Provincial Programs', 'programs'),
    ('programs.manage', 'Manage Provincial Programs', 'programs'),
    ('compliance.view', 'View Compliance & Regulatory Records', 'compliance'),
    ('compliance.manage', 'Manage Compliance & Regulatory Records', 'compliance'),
]

ROLES = {
    'national_admin': {
        'name': 'National Administrator',
        'description': 'Full access to all modules and staff management',
        'permissions': [p[0] for p in PERMISSIONS],
    },
    'provincial_officer': {
        'name': 'Provincial Waste Officer',
        'description': 'Access assigned provincial portal — programs, categories, activities, and facilities',
        'permissions': [
            'dashboard.view',
            'provincial_portal.view',
            'provincial_portal.manage',
            'ordinances.view',
            'ordinances.manage',
            'programs.view',
            'programs.manage',
            'categories.view',
            'activities.view',
            'activities.manage',
            'facilities.view',
            'facilities.manage',
            'projects.view',
            'projects.manage',
            'resources.view',
            'resources.manage',
            'compliance.view',
            'compliance.manage',
            'data_import_export.view',
            'data_import_export.submit',
        ],
    },
    'data_entry': {
        'name': 'Provincial Data Entry',
        'description': 'Enter provincial program, activity, and facility forms for assigned province',
        'permissions': [
            'dashboard.view',
            'provincial_portal.view',
            'programs.view',
            'programs.manage',
            'categories.view',
            'activities.view',
            'activities.manage',
            'facilities.view',
            'facilities.manage',
            'projects.view',
            'projects.manage',
            'resources.view',
            'resources.manage',
            'compliance.view',
            'compliance.manage',
            'data_import_export.view',
            'data_import_export.submit',
        ],
    },
    'national_viewer': {
        'name': 'National Viewer',
        'description': 'Read-only access to all national data',
        'permissions': [p[0] for p in PERMISSIONS if p[0].endswith('.view')],
    },
}


class Command(BaseCommand):
    help = 'Seed staff roles, permissions, and provincial staff profiles'

    def handle(self, *args, **options):
        self.stdout.write('Seeding staff roles and permissions...')

        perm_objects = {}
        for code, name, module in PERMISSIONS:
            perm, _ = PortalPermission.objects.update_or_create(
                code=code,
                defaults={'name': name, 'module': module},
            )
            perm_objects[code] = perm

        role_objects = {}
        for code, data in ROLES.items():
            group, _ = Group.objects.get_or_create(name=data['name'])
            role, _ = PortalRole.objects.update_or_create(
                code=code,
                defaults={
                    'name': data['name'],
                    'description': data['description'],
                    'django_group': group,
                    'is_staff_only': True,
                },
            )
            role.permissions.set([perm_objects[c] for c in data['permissions'] if c in perm_objects])
            role_objects[code] = role

        national_user, created = User.objects.get_or_create(
            username='ecd.admin',
            defaults={
                'email': 'admin@ecd.gov.sb',
                'first_name': 'ECD',
                'last_name': 'Administrator',
                'is_staff': True,
                'is_superuser': True,
            },
        )
        if created:
            national_user.set_password('admin123')
            national_user.save()
        elif not national_user.is_superuser:
            national_user.is_staff = True
            national_user.is_superuser = True
            national_user.save(update_fields=['is_staff', 'is_superuser'])

        national_profile, _ = StaffProfile.objects.update_or_create(
            employee_id='ECD-NAT-001',
            defaults={
                'user': national_user,
                'job_title': 'National Waste Database Administrator',
                'department': 'Environment and Conservation Division',
                'staff_type': 'national',
                'organization': 'Ministry of Environment',
                'phone': '788888',
                'is_active': True,
            },
        )
        national_profile.roles.set([role_objects['national_admin']])

        for province in Province.objects.all():
            code = province.code.lower()
            username = f'staff.{code}'
            is_city_council = province.code == 'HCC'
            org_name = province.name if is_city_council else f'{province.name} Provincial Government'
            job_title = (
                f'{province.name} Waste Officer'
                if is_city_council
                else f'{province.name} Provincial Waste Officer'
            )
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    'email': f'{code}@ecd.gov.sb',
                    'first_name': province.name.split()[0],
                    'last_name': 'Officer' if is_city_council else 'Provincial Officer',
                    'is_staff': True,
                },
            )
            if created:
                user.set_password('staff123')
                user.save()

            profile, _ = StaffProfile.objects.update_or_create(
                employee_id=f'ECD-{province.code}-001',
                defaults={
                    'user': user,
                    'province': province,
                    'job_title': job_title,
                    'department': org_name,
                    'staff_type': 'provincial',
                    'organization': org_name,
                    'phone': '788888',
                    'is_active': True,
                },
            )
            profile.roles.set([role_objects['provincial_officer']])

        self.stdout.write(self.style.SUCCESS(
            f'Staff seed complete: {PortalPermission.objects.count()} permissions, '
            f'{PortalRole.objects.count()} roles, {StaffProfile.objects.count()} staff profiles.'
        ))
        self.stdout.write('Login credentials:')
        self.stdout.write('  National Admin: ecd.admin / admin123')
        self.stdout.write('  Provincial Staff: staff.<province_code> / staff123  (e.g. staff.mal, staff.hcc)')
