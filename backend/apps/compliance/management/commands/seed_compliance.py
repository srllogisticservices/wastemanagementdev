from datetime import date, timedelta

from django.core.management.base import BaseCommand

from apps.complaints.models import PublicComplaint
from apps.compliance.models import (
    ChemicalInventory,
    ChemicalManagementRecord,
    ComplaintRegistryEntry,
    ComplianceReport,
    IllegalWasteTradeRecord,
    InternationalFrameworkReport,
    PlasticBanPermit,
    PlasticInventory,
    PollutionAbatementNotice,
    RegulatoryApplication,
    StopWorkNotice,
    TransboundaryMovement,
    WasteDischargeLicence,
    WasteSurvey,
)
from apps.geography.models import Province


class Command(BaseCommand):
    help = 'Seed compliance, regulatory, inventory, and international framework records'

    def handle(self, *args, **options):
        self.stdout.write('Seeding compliance & regulatory records...')
        today = date.today()
        created = 0

        mal = Province.objects.filter(code='MAL').first()
        gua = Province.objects.filter(code='GUA').first()
        wes = Province.objects.filter(code='WES').first()
        hcc = Province.objects.filter(code='HCC').first()

        if not mal:
            self.stdout.write(self.style.WARNING('Run seed_data first — no provinces found.'))
            return

        provinces = [p for p in [mal, gua, wes, hcc] if p]

        for i, province in enumerate(provinces):
            code = province.code
            _, c = WasteDischargeLicence.objects.update_or_create(
                licence_number=f'WDL-{code}-2024-001',
                defaults={
                    'province': province,
                    'holder_name': f'{province.name} Industrial Estate',
                    'discharge_location': f'{province.name} treatment outfall',
                    'waste_type': 'Treated wastewater',
                    'issued_date': today - timedelta(days=180 + i * 10),
                    'expiry_date': today + timedelta(days=365),
                    'status': 'active',
                    'conditions': 'Monthly effluent monitoring required.',
                },
            )
            created += c

            _, c = PollutionAbatementNotice.objects.update_or_create(
                notice_number=f'PAN-{code}-2025-001',
                defaults={
                    'province': province,
                    'recipient': f'{province.name} Market Operator',
                    'issued_date': today - timedelta(days=60),
                    'compliance_deadline': today + timedelta(days=30),
                    'pollution_type': 'Solid waste / litter',
                    'description': 'Failure to manage market waste and drainage pollution.',
                    'status': 'issued',
                },
            )
            created += c

            _, c = StopWorkNotice.objects.update_or_create(
                notice_number=f'SWN-{code}-2025-001',
                defaults={
                    'province': province,
                    'recipient': f'{province.name} Construction Contractor',
                    'site_location': f'{province.name} coastal works site',
                    'issued_date': today - timedelta(days=45),
                    'reason': 'Unauthorised waste disposal at construction site.',
                    'status': 'active',
                },
            )
            created += c

            _, c = RegulatoryApplication.objects.update_or_create(
                application_number=f'APP-{code}-2026-001',
                defaults={
                    'province': province,
                    'application_type': 'discharge_licence',
                    'applicant_name': f'{province.name} Fisheries Processing Ltd',
                    'submitted_date': today - timedelta(days=20),
                    'description': 'Renewal of waste discharge licence.',
                    'status': 'under_review',
                },
            )
            created += c

            _, c = ComplianceReport.objects.update_or_create(
                title=f'{province.name} Waste Compliance Report 2025',
                report_type='annual',
                defaults={
                    'province': province,
                    'reporting_period': '2025',
                    'author': 'ECD Provincial Officer',
                    'submitted_date': today - timedelta(days=90),
                    'summary': f'Annual compliance summary for {province.name}.',
                    'status': 'published',
                },
            )
            created += c

            _, c = PlasticBanPermit.objects.update_or_create(
                permit_number=f'PBP-{code}-2025-001',
                defaults={
                    'province': province,
                    'holder_name': f'{province.name} Medical Supplies',
                    'plastic_type': 'Medical-grade plastic packaging',
                    'purpose': 'Essential medical supplies exemption under plastic ban.',
                    'issued_date': today - timedelta(days=120),
                    'expiry_date': today + timedelta(days=245),
                    'status': 'active',
                },
            )
            created += c

            complaint = PublicComplaint.objects.filter(province=province).first()
            _, c = ComplaintRegistryEntry.objects.update_or_create(
                registry_number=f'CR-{code}-2026-001',
                defaults={
                    'province': province,
                    'complaint': complaint,
                    'complainant_name': complaint.complainant_name if complaint else '',
                    'subject': f'Waste pollution complaint — {province.name}',
                    'registered_date': today - timedelta(days=15),
                    'category': 'Environmental pollution',
                    'status': 'investigating',
                    'notes': 'Formal registry entry for ECD tracking.',
                },
            )
            created += c

            _, c = ChemicalManagementRecord.objects.update_or_create(
                record_reference=f'CMR-{code}-2025-001',
                defaults={
                    'province': province,
                    'chemical_name': 'Sodium Hypochlorite',
                    'cas_number': '7681-52-9',
                    'quantity': 250,
                    'unit': 'L',
                    'storage_location': f'{province.name} ECD store',
                    'handler_name': 'Provincial Environment Officer',
                    'record_date': today - timedelta(days=30),
                    'management_action': 'Secure storage and usage log maintained.',
                    'status': 'active',
                },
            )
            created += c

            _, c = WasteSurvey.objects.update_or_create(
                survey_name=f'{province.name} Household Waste Generation Survey 2025',
                defaults={
                    'province': province,
                    'survey_type': 'household',
                    'location': province.name,
                    'start_date': today - timedelta(days=100),
                    'end_date': today - timedelta(days=70),
                    'methodology': 'Stratified household sampling — 120 households.',
                    'lead_agency': 'ECD / Provincial Government',
                    'status': 'completed',
                    'findings_summary': 'Average household waste generation 0.8 kg/day.',
                },
            )
            created += c

            _, c = ChemicalInventory.objects.update_or_create(
                province=province,
                chemical_name='Diesel fuel (storage)',
                inventory_date=today - timedelta(days=7),
                defaults={
                    'cas_number': '68334-30-5',
                    'quantity_kg': 1200,
                    'storage_location': f'{province.name} government depot',
                    'facility_name': 'Provincial depot',
                    'hazard_class': 'Flammable liquid',
                    'status': 'in_stock',
                },
            )
            created += c

            _, c = PlasticInventory.objects.update_or_create(
                province=province,
                plastic_type='Single-use plastic bags (legacy stock)',
                inventory_date=today - timedelta(days=7),
                defaults={
                    'quantity_kg': 85,
                    'source': 'Pre-ban commercial stock',
                    'storage_location': f'{province.name} warehouse',
                    'ban_status': 'legacy_stock',
                    'status': 'in_stock',
                },
            )
            created += c

        frameworks = [
            ('basel', 'Solomon Islands Basel Convention Annual Report', 2025),
            ('stockholm', 'Persistent Organic Pollutants National Implementation Report', 2025),
            ('rotterdam', 'Prior Informed Consent — Chemical Import Notification', 2025),
        ]
        for framework, title, year in frameworks:
            _, c = InternationalFrameworkReport.objects.update_or_create(
                framework=framework,
                title=title,
                report_year=year,
                defaults={
                    'submitted_date': today - timedelta(days=40),
                    'obligation_summary': f'National reporting obligation under {framework} convention.',
                    'status': 'submitted',
                },
            )
            created += c

        _, c = TransboundaryMovement.objects.update_or_create(
            notification_number='TBM-SB-2025-001',
            defaults={
                'origin_country': 'Australia',
                'destination_country': 'Solomon Islands',
                'waste_description': 'Used lead-acid batteries for recycling',
                'waste_code': 'A1180',
                'quantity_tons': 12.5,
                'movement_date': today - timedelta(days=25),
                'movement_type': 'import',
                'status': 'approved',
                'notes': 'Prior notification under Basel Convention.',
            },
        )
        created += c

        _, c = TransboundaryMovement.objects.update_or_create(
            notification_number='TBM-SB-2025-002',
            defaults={
                'origin_country': 'Solomon Islands',
                'destination_country': 'New Zealand',
                'waste_description': 'E-waste for certified recycling',
                'waste_code': 'A1180',
                'quantity_tons': 8.0,
                'movement_date': today - timedelta(days=10),
                'movement_type': 'export',
                'status': 'in_transit',
            },
        )
        created += c

        _, c = IllegalWasteTradeRecord.objects.update_or_create(
            case_reference='IWT-SB-2025-001',
            defaults={
                'title': 'Suspected illegal import of mixed hazardous waste',
                'origin_country': 'Unknown',
                'destination_country': 'Solomon Islands',
                'waste_type': 'Mixed industrial waste',
                'investigation_date': today - timedelta(days=50),
                'description': 'Container inspection flagged non-declared hazardous materials.',
                'status': 'investigating',
            },
        )
        created += c

        self.stdout.write(self.style.SUCCESS(
            f'Compliance seed complete — {created} records created/updated across '
            f'{len(provinces)} provinces + national/international records.'
        ))
