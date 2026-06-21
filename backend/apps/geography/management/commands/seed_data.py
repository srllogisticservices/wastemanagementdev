from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.administration.models import SystemSetting
from apps.facilities.models import WasteFacility
from apps.geography.models import CollectionRoute, GISLocation, Province, Ward
from apps.ordinances.models import ProvincialActionPlan, ProvincialOrdinance, ProvincialStrategy
from apps.portal_structure import SOLOMON_PROVINCES, WASTE_CATEGORY_TREE
from apps.programs.models import AwarenessProgram, CollectionProgram, ProvincialWasteProgram, RecyclingProgram
from apps.projects.models import Project, ProjectStatusComment
from apps.reports.models import DashboardAnalytics, MonitoringReport, NationalReports
from apps.resources.models import Document
from apps.waste_categories.models import WasteCategory, WasteSubCategory


class Command(BaseCommand):
    help = 'Seed Solomon Islands waste management reference data'

    def handle(self, *args, **options):
        self.stdout.write('Seeding Waste Management Database Portal...')

        for code, data in WASTE_CATEGORY_TREE.items():
            category, _ = WasteCategory.objects.update_or_create(
                code=code,
                defaults={'name': data['name'], 'description': data['description']},
            )
            for name, sub_code, desc in data['subcategories']:
                WasteSubCategory.objects.update_or_create(
                    category=category,
                    code=sub_code,
                    defaults={'name': name, 'description': desc},
                )

        for name, code, desc in SOLOMON_PROVINCES:
            province, _ = Province.objects.update_or_create(
                code=code,
                defaults={'name': name, 'description': desc},
            )

            Ward.objects.get_or_create(
                province=province,
                code='W01',
                defaults={'name': f'{name} Ward 1', 'population': 45000},
            )

            ProvincialOrdinance.objects.get_or_create(
                province=province,
                title=f'{name} Waste Management Ordinance 2024',
                defaults={
                    'ordinance_number': f'ORD-{code}-2024',
                    'description': f'Provincial waste management ordinance for {name}',
                    'effective_date': timezone.now().date(),
                    'status': 'active',
                },
            )

            strategy, _ = ProvincialStrategy.objects.get_or_create(
                province=province,
                title=f'{name} Waste Strategy 2024-2030',
                defaults={
                    'description': f'Strategic plan for waste management in {name}',
                    'start_date': timezone.now().date(),
                    'status': 'active',
                },
            )

            ProvincialActionPlan.objects.get_or_create(
                province=province,
                title=f'{name} Action Plan Phase 1',
                defaults={
                    'strategy': strategy,
                    'description': 'Initial implementation phase',
                    'start_date': timezone.now().date(),
                    'status': 'in_progress',
                },
            )

            program, _ = ProvincialWasteProgram.objects.get_or_create(
                province=province,
                name=f'{name} Integrated Waste Program',
                defaults={
                    'description': f'Integrated waste management program for {name}',
                    'start_date': timezone.now().date(),
                    'status': 'active',
                },
            )

            AwarenessProgram.objects.get_or_create(
                province=province,
                name=f'{name} Community Awareness Campaign',
                defaults={
                    'waste_program': program,
                    'description': 'Public awareness on waste segregation',
                    'target_audience': 'Households and schools',
                    'start_date': timezone.now().date(),
                    'status': 'active',
                },
            )

            CollectionProgram.objects.get_or_create(
                province=province,
                name=f'{name} Curbside Collection',
                defaults={
                    'waste_program': program,
                    'description': 'Weekly curbside waste collection',
                    'collection_method': 'curbside',
                    'frequency': 'Weekly',
                    'start_date': timezone.now().date(),
                    'status': 'active',
                },
            )

            RecyclingProgram.objects.get_or_create(
                province=province,
                name=f'{name} Recycling Initiative',
                defaults={
                    'waste_program': program,
                    'description': 'Plastic and paper recycling program',
                    'recycling_type': 'mixed',
                    'start_date': timezone.now().date(),
                    'status': 'active',
                },
            )

            landfill, _ = GISLocation.objects.get_or_create(
                province=province,
                location_name=f'{name} Main Landfill',
                defaults={
                    'location_type': 'landfill',
                    'latitude': -9.4000,
                    'longitude': 160.0000,
                    'description': 'Primary disposal site',
                },
            )

            GISLocation.objects.get_or_create(
                province=province,
                location_name=f'{name} Illegal Dumping Hotspot',
                defaults={
                    'location_type': 'illegal_dumping',
                    'risk_level': 'high',
                    'latitude': -9.4100,
                    'longitude': 160.0100,
                    'description': 'Monitored illegal dumping area',
                },
            )

            CollectionRoute.objects.get_or_create(
                province=province,
                route_name=f'{name} Urban Collection Route A',
                defaults={
                    'description': 'Primary urban waste collection route',
                    'frequency': 'Weekly',
                    'waypoints': [],
                },
            )

            WasteFacility.objects.get_or_create(
                province=province,
                name=f'{name} Main Landfill',
                facility_type='landfill',
                defaults={
                    'gis_location': landfill,
                    'status': 'operational',
                    'operator': f'{name} Provincial Government',
                    'description': 'Primary landfill facility',
                    'commissioned_date': timezone.now().date(),
                },
            )

            WasteFacility.objects.get_or_create(
                province=province,
                name=f'{name} Recycling Center',
                facility_type='recycling_center',
                defaults={
                    'status': 'operational',
                    'description': 'Provincial recycling center',
                    'commissioned_date': timezone.now().date(),
                },
            )

        Project.objects.filter(
            name='J-PRISM 3 - Solomon Islands',
            project_type='j_prism_3',
        ).delete()

        Project.objects.update_or_create(
            name='J-JRISMS (J-PRISM 3) - Solomon Islands',
            defaults={
                'project_type': 'j_prism_3',
                'description': (
                    'Japan-Pacific Regional Investment in Solid Waste Management Phase 3 — '
                    'national J-JRISMS framework program coordinating solid waste management '
                    'capacity building, policy support, and provincial implementation across '
                    'all provinces and city councils of Solomon Islands.'
                ),
                'implementing_agency': 'Environment and Conservation Division',
                'donor_agency': 'JICA',
                'contact_person': 'National J-JRISMS Coordinator',
                'contact_phone': '+677 20001',
                'external_url': 'https://www.mecdm.gov.sb/',
                'budget': 2500000.00,
                'start_date': timezone.datetime(2024, 1, 1).date(),
                'end_date': timezone.datetime(2028, 12, 31).date(),
                'status': 'active',
            },
        )

        malaita = Province.objects.filter(code='MAL').first()
        if malaita:
            Project.objects.update_or_create(
                name='Malaita Provincial Integrated Waste Management Plan',
                defaults={
                    'province': malaita,
                    'project_type': 'provincial',
                    'description': (
                        'Provincial-led program to strengthen waste collection coverage, '
                        'improve landfill operations, and align Malaita waste services with '
                        'the national J-JRISMS framework.'
                    ),
                    'implementing_agency': 'Malaita Provincial Government — Environment Unit',
                    'donor_agency': '',
                    'contact_person': 'Provincial Waste Officer',
                    'contact_phone': '+677 40100',
                    'external_url': '',
                    'budget': 450000.00,
                    'start_date': timezone.datetime(2025, 3, 1).date(),
                    'end_date': timezone.datetime(2027, 2, 28).date(),
                    'status': 'active',
                },
            )

            Project.objects.update_or_create(
                name='Malaita Waste Collection Equipment Support',
                defaults={
                    'province': malaita,
                    'project_type': 'donor',
                    'description': (
                        'Donor-funded procurement of collection vehicles, bins, and '
                        'maintenance support for urban and peri-urban waste services in Malaita.'
                    ),
                    'implementing_agency': 'Malaita Provincial Government',
                    'donor_agency': 'JICA',
                    'contact_person': 'Donor Liaison Officer',
                    'contact_phone': '+677 40105',
                    'external_url': 'https://www.jica.go.jp/',
                    'budget': 680000.00,
                    'start_date': timezone.datetime(2025, 6, 1).date(),
                    'end_date': timezone.datetime(2026, 5, 31).date(),
                    'status': 'planned',
                },
            )

            Project.objects.update_or_create(
                name='Auki Community Clean-Up Initiative',
                defaults={
                    'province': malaita,
                    'project_type': 'community',
                    'description': (
                        'Community-based project engaging ward committees, churches, and youth '
                        'groups in monthly clean-up days, illegal dumping reduction, and local '
                        'sorting points in the Auki area.'
                    ),
                    'implementing_agency': 'Auki Community Waste Committee',
                    'donor_agency': '',
                    'contact_person': 'Community Coordinator — Auki',
                    'contact_phone': '+677 7421001',
                    'external_url': '',
                    'budget': 25000.00,
                    'start_date': timezone.datetime(2025, 1, 15).date(),
                    'end_date': timezone.datetime(2025, 12, 15).date(),
                    'status': 'active',
                },
            )

            Project.objects.update_or_create(
                name='Malaita Schools Waste Segregation Campaign',
                defaults={
                    'province': malaita,
                    'project_type': 'awareness_campaign',
                    'description': (
                        'Awareness campaign targeting primary and secondary schools on waste '
                        'segregation, composting at school gardens, and reducing single-use plastics. '
                        'Includes teacher training kits and student poster competitions.'
                    ),
                    'implementing_agency': 'Malaita Provincial Education & Environment Offices',
                    'donor_agency': 'UNDP Pacific',
                    'contact_person': 'Campaign Facilitator',
                    'contact_phone': '+677 40120',
                    'external_url': '',
                    'budget': 18000.00,
                    'start_date': timezone.datetime(2025, 4, 1).date(),
                    'end_date': timezone.datetime(2025, 9, 30).date(),
                    'status': 'active',
                },
            )

        honiara = Province.objects.filter(code='HCC').first()
        if honiara:
            Project.objects.update_or_create(
                name='Honiara City Urban Waste Modernization',
                defaults={
                    'province': honiara,
                    'project_type': 'provincial',
                    'description': (
                        'City council program to expand urban waste collection, improve '
                        'transfer station operations, and align Honiara services with J-JRISMS.'
                    ),
                    'implementing_agency': 'Honiara City Council — Environment & Health Division',
                    'contact_person': 'City Waste Coordinator',
                    'contact_phone': '+677 22001',
                    'budget': 520000.00,
                    'start_date': timezone.datetime(2025, 2, 1).date(),
                    'end_date': timezone.datetime(2027, 1, 31).date(),
                    'status': 'active',
                },
            )

        admin_user = User.objects.filter(username='ecd.admin').first()
        if admin_user:
            comment_samples = [
                (
                    'J-JRISMS (J-PRISM 3) - Solomon Islands',
                    'National coordination meeting completed. All provinces briefed on J-JRISMS reporting requirements.',
                ),
                (
                    'Malaita Provincial Integrated Waste Management Plan',
                    'Provincial steering committee convened. Ward coverage assessment scheduled for next quarter.',
                ),
                (
                    'Malaita Waste Collection Equipment Support',
                    'Donor procurement documents under review. Project remains in planned status pending JICA approval.',
                ),
                (
                    'Auki Community Clean-Up Initiative',
                    'April clean-up day completed with 120 volunteers. Illegal dumping hotspots reduced in central Auki.',
                ),
                (
                    'Malaita Schools Waste Segregation Campaign',
                    'Teacher training delivered to 15 schools. Segregation bins distributed; monitoring visit planned for term 2.',
                ),
            ]
            for project_name, body in comment_samples:
                project = Project.objects.filter(name=project_name).first()
                if project and not project.status_comments.filter(body=body).exists():
                    ProjectStatusComment.objects.create(
                        project=project,
                        author=admin_user,
                        body=body,
                        status_at_comment=project.status,
                    )

        NationalReports.objects.get_or_create(
            title='Solomon Islands National Waste Management Report 2024',
            defaults={
                'report_type': 'annual',
                'report_date': timezone.now().date(),
                'summary': 'Annual national waste management statistics and progress report',
            },
        )

        MonitoringReport.objects.get_or_create(
            title='National Waste Generation Report 2024',
            report_category='waste_generation',
            defaults={
                'report_date': timezone.now().date(),
                'summary': 'National waste generation monitoring report',
                'unit': 'tons',
            },
        )

        Document.objects.get_or_create(
            title='National Waste Management Policy',
            document_type='policy',
            defaults={
                'description': 'National policy framework for waste management',
                'author': 'Ministry of Environment',
                'published_date': timezone.now().date(),
            },
        )

        for province in Province.objects.all():
            DashboardAnalytics.objects.get_or_create(
                province=province,
                metric_name='Waste Collection Rate',
                period_start=timezone.now().date(),
                period_end=timezone.now().date(),
                defaults={
                    'metric_value': 75.0,
                    'unit': 'percent',
                    'notes': 'KPI monitoring target',
                },
            )

        SystemSetting.objects.get_or_create(
            key='portal_name',
            defaults={
                'value': 'Waste Management Database Portal',
                'description': 'Official portal display name',
            },
        )

        SystemSetting.objects.get_or_create(
            key='country',
            defaults={
                'value': 'Solomon Islands',
                'description': 'Country for national reporting',
            },
        )

        self.stdout.write(self.style.SUCCESS(
            f'Seed complete: {Province.objects.count()} provinces, '
            f'{WasteCategory.objects.count()} categories, '
            f'{WasteSubCategory.objects.count()} sub-categories, '
            f'{Project.objects.count()} projects.'
        ))
