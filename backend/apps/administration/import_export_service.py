"""ECD standard templates, validation, and import/export execution."""

import csv
import io
from datetime import date, datetime
from decimal import Decimal, InvalidOperation

from django.db import transaction
from django.utils import timezone

from apps.complaints.models import PublicComplaint
from apps.facilities.models import WasteFacility
from apps.geography.models import GISLocation, Province
from apps.waste_activities.models import WasteCollection
from apps.waste_categories.models import WasteCategory

ECD_TEMPLATES = {
    'provinces': {
        'label': 'Provinces',
        'description': 'ECD standard province registry template',
        'columns': ['name', 'code', 'description', 'is_active'],
        'sample_row': ['Malaita', 'MAL', 'Malaita Province', 'true'],
        'auto_import': True,
    },
    'waste_categories': {
        'label': 'Waste Categories',
        'description': 'National waste classification categories',
        'columns': ['name', 'code', 'description', 'is_active'],
        'sample_row': ['Solid Waste', 'SOLID', 'Municipal solid waste', 'true'],
        'auto_import': True,
    },
    'waste_facilities': {
        'label': 'Waste Facilities',
        'description': 'Landfills, dumpsites, transfer stations, and collection points',
        'columns': [
            'province_code', 'name', 'facility_type', 'record_date', 'capacity_tons',
            'operator', 'status',
        ],
        'sample_row': ['MAL', 'Auki Landfill', 'landfill', '2026-01-15', '1200', 'ECD', 'operational'],
        'auto_import': True,
    },
    'waste_collections': {
        'label': 'Waste Collections',
        'description': 'Provincial waste collection activity records',
        'columns': [
            'province_code', 'category_code', 'collection_date',
            'quantity_tons', 'location_description',
        ],
        'sample_row': ['MAL', 'SOLID', '2026-01-15', '12.5', 'Auki town collection'],
        'auto_import': True,
    },
    'complaints': {
        'label': 'Public Complaints',
        'description': 'Public complaints and enforcement intake',
        'columns': [
            'province_code', 'complaint_type', 'description',
            'reported_date', 'status',
        ],
        'sample_row': [
            'MAL', 'illegal_dumping', 'Dumping near market area',
            '2026-02-01', 'received',
        ],
        'auto_import': True,
    },
    'gis_locations': {
        'label': 'GIS Locations',
        'description': 'Waste sites and mapped locations',
        'columns': [
            'province_code', 'location_name', 'location_type',
            'latitude', 'longitude', 'risk_level',
        ],
        'sample_row': ['MAL', 'Auki Dumpsite', 'waste_site', '-8.7678', '160.7038', 'medium'],
        'auto_import': True,
    },
}

NATIONAL_ONLY_TEMPLATES = {'provinces', 'waste_categories'}
PROVINCIAL_TEMPLATES = {
    code for code in ECD_TEMPLATES if code not in NATIONAL_ONLY_TEMPLATES
}

ALLOWED_IMPORT_FORMATS = {'csv', 'json'}
MANUAL_REVIEW_FORMATS = {'pdf', 'xlsx', 'other'}


def template_has_province_column(template_code):
    """Return True when the ECD template rows include a province_code column."""
    meta = ECD_TEMPLATES.get(template_code)
    return bool(meta and 'province_code' in meta['columns'])


def validate_provincial_user_scope(template_code, rows, province_code):
    """
    Ensure provincial import/export rows match the logged-in provincial user's province.

    Example: Western staff (WES) may only import/export rows with province_code WES.
    """
    if not province_code or not template_has_province_column(template_code):
        return []

    expected = str(province_code).strip().upper()
    errors = []
    for idx, row in enumerate(rows, start=2):
        pc = (row.get('province_code') or '').strip().upper()
        if not pc:
            errors.append(
                f'Line {idx}: province_code is required and must be {expected} '
                f'for your provincial portal ({expected}).'
            )
        elif pc != expected:
            errors.append(
                f'Line {idx}: province_code must be {expected} for your provincial portal '
                f'(found {pc}). Update the file before importing.'
            )
    return errors


def provincial_scope_summary(template_code, province_code, rows, errors):
    """Build a simple validation summary for provincial staff import/export jobs."""
    if not province_code:
        return {
            'active': False,
            'province_code': None,
            'valid': True,
            'message': 'National scope — all provinces allowed.',
            'rows_checked': len(rows),
            'rows_matched': len(rows),
        }

    if not template_has_province_column(template_code):
        return {
            'active': False,
            'province_code': province_code,
            'valid': True,
            'message': 'Template is not province-scoped.',
            'rows_checked': len(rows),
            'rows_matched': len(rows),
        }

    expected = str(province_code).strip().upper()
    matched = sum(
        1 for row in rows
        if (row.get('province_code') or '').strip().upper() == expected
    )
    return {
        'active': True,
        'province_code': expected,
        'valid': len(errors) == 0,
        'message': (
            f'All {len(rows)} row(s) match provincial portal {expected}.'
            if len(errors) == 0
            else f'Provincial portal {expected}: fix province_code on mismatched rows before import.'
        ),
        'rows_checked': len(rows),
        'rows_matched': matched,
    }


def get_template_list(provincial_only=False):
    codes = PROVINCIAL_TEMPLATES if provincial_only else ECD_TEMPLATES.keys()
    return [
        {
            'code': code,
            'label': meta['label'],
            'description': meta['description'],
            'columns': meta['columns'],
            'auto_import': meta['auto_import'],
            'scope': 'national' if code in NATIONAL_ONLY_TEMPLATES else 'provincial',
        }
        for code, meta in ECD_TEMPLATES.items()
        if code in codes
    ]


def generate_template_csv(template_code, province_code=None):
    meta = ECD_TEMPLATES.get(template_code)
    if not meta:
        raise ValueError(f'Unknown template: {template_code}')
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(meta['columns'])
    sample = list(meta['sample_row'])
    if province_code and 'province_code' in meta['columns']:
        idx = meta['columns'].index('province_code')
        sample[idx] = province_code
    writer.writerow(sample)
    return output.getvalue()


def _parse_bool(value):
    return str(value).strip().lower() in ('1', 'true', 'yes', 'y')


def _parse_date(value):
    if not value:
        raise ValueError('Date is required')
    for fmt in ('%Y-%m-%d', '%d/%m/%Y', '%m/%d/%Y'):
        try:
            return datetime.strptime(str(value).strip(), fmt).date()
        except ValueError:
            continue
    raise ValueError(f'Invalid date: {value}')


def _read_csv_rows(file_obj):
    content = file_obj.read()
    if isinstance(content, bytes):
        content = content.decode('utf-8-sig')
    reader = csv.DictReader(io.StringIO(content))
    return list(reader)


def validate_import_file(template_code, file_format, file_obj, province_code=None):
    """Validate uploaded file; returns validation report dict."""
    meta = ECD_TEMPLATES.get(template_code)
    if not meta:
        return {
            'valid': False,
            'errors': [f'Unknown ECD template: {template_code}'],
            'preview_rows': [],
            'requires_manual_review': False,
        }

    if province_code and template_code in NATIONAL_ONLY_TEMPLATES:
        return {
            'valid': False,
            'errors': ['This template is restricted to national administrators.'],
            'preview_rows': [],
            'requires_manual_review': False,
        }

    if file_format in MANUAL_REVIEW_FORMATS:
        return {
            'valid': True,
            'errors': [],
            'warnings': [
                f'{file_format.upper()} files require manual verification by an administrator '
                'before approval. Data will be archived; automatic database import is not performed.',
            ],
            'preview_rows': [],
            'requires_manual_review': True,
            'row_count': 0,
        }

    if file_format != 'csv':
        return {
            'valid': False,
            'errors': [f'Automatic validation supports CSV only (received {file_format}).'],
            'preview_rows': [],
            'requires_manual_review': False,
        }

    try:
        rows = _read_csv_rows(file_obj)
    except Exception as exc:
        return {
            'valid': False,
            'errors': [f'Could not read CSV file: {exc}'],
            'preview_rows': [],
            'requires_manual_review': False,
        }

    required = set(meta['columns'])
    errors = []
    warnings = []
    preview = []

    if not rows:
        errors.append('CSV file contains no data rows.')
    else:
        headers = set(rows[0].keys())
        missing = required - headers
        if missing:
            errors.append(f'Missing required columns: {", ".join(sorted(missing))}')

        for idx, row in enumerate(rows, start=2):
            row_errors = _validate_row(template_code, row, idx)
            if row_errors:
                errors.extend(row_errors)
            if idx <= 51:
                preview.append({k: row.get(k, '') for k in meta['columns']})

        if province_code:
            errors.extend(validate_provincial_user_scope(template_code, rows, province_code))

        if len(rows) > 50:
            warnings.append(f'Preview shows first 50 of {len(rows)} rows.')

    scope = provincial_scope_summary(template_code, province_code, rows if rows else [], [
        e for e in errors if 'province_code' in e
    ])

    return {
        'valid': len(errors) == 0,
        'errors': errors[:20],
        'warnings': warnings,
        'preview_rows': preview[:10],
        'requires_manual_review': False,
        'row_count': len(rows),
        'provincial_scope': scope,
    }


def _validate_row(template_code, row, line_no):
    errors = []
    if template_code == 'provinces':
        if not row.get('name') or not row.get('code'):
            errors.append(f'Line {line_no}: name and code are required.')
    elif template_code == 'waste_categories':
        if not row.get('name') or not row.get('code'):
            errors.append(f'Line {line_no}: name and code are required.')
    elif template_code == 'waste_facilities':
        if not row.get('province_code') or not row.get('name'):
            errors.append(f'Line {line_no}: province_code and name are required.')
        try:
            _parse_date(row.get('record_date'))
        except ValueError:
            errors.append(f'Line {line_no}: invalid record_date.')
    elif template_code == 'waste_collections':
        if not row.get('province_code') or not row.get('category_code'):
            errors.append(f'Line {line_no}: province_code and category_code are required.')
        try:
            _parse_date(row.get('collection_date'))
            Decimal(str(row.get('quantity_tons') or '0'))
        except (ValueError, InvalidOperation):
            errors.append(f'Line {line_no}: invalid collection_date or quantity_tons.')
    elif template_code == 'complaints':
        if not row.get('province_code') or not row.get('description'):
            errors.append(f'Line {line_no}: province_code and description are required.')
        try:
            _parse_date(row.get('reported_date'))
        except ValueError:
            errors.append(f'Line {line_no}: invalid reported_date.')
    elif template_code == 'gis_locations':
        if not row.get('province_code') or not row.get('location_name'):
            errors.append(f'Line {line_no}: province_code and location_name are required.')
    return errors


def execute_import(record):
    """Apply approved import to database. Returns (success, records_count, error_log)."""
    if record.file_format in MANUAL_REVIEW_FORMATS:
        return True, 0, 'File archived after manual verification (no automatic import).'

    if not record.file:
        return False, 0, 'No file attached to import record.'

    try:
        record.file.open('rb')
        rows = _read_csv_rows(record.file)
        record.file.close()
    except Exception as exc:
        return False, 0, str(exc)

    province_code = record.province.code if record.province_id else None
    scope_errors = validate_provincial_user_scope(
        record.template_code or record.data_module,
        rows,
        province_code,
    )
    if scope_errors:
        return False, 0, '; '.join(scope_errors[:20])

    handler = {
        'provinces': _import_provinces,
        'waste_categories': _import_waste_categories,
        'waste_facilities': _import_waste_facilities,
        'waste_collections': _import_waste_collections,
        'complaints': _import_complaints,
        'gis_locations': _import_gis_locations,
    }.get(record.template_code or record.data_module)

    if not handler:
        return False, 0, f'No import handler for module: {record.data_module}'

    try:
        with transaction.atomic():
            count = handler(rows)
        return True, count, ''
    except Exception as exc:
        return False, 0, str(exc)


def _import_provinces(rows):
    count = 0
    for row in rows:
        Province.objects.update_or_create(
            code=row['code'].strip().upper(),
            defaults={
                'name': row['name'].strip(),
                'description': row.get('description', ''),
                'is_active': _parse_bool(row.get('is_active', 'true')),
            },
        )
        count += 1
    return count


def _import_waste_categories(rows):
    count = 0
    for row in rows:
        WasteCategory.objects.update_or_create(
            code=row['code'].strip().upper(),
            defaults={
                'name': row['name'].strip(),
                'description': row.get('description', ''),
                'is_active': _parse_bool(row.get('is_active', 'true')),
            },
        )
        count += 1
    return count


def _get_province(code):
    return Province.objects.filter(code__iexact=code.strip()).first()


def _import_waste_facilities(rows):
    count = 0
    for row in rows:
        province = _get_province(row['province_code'])
        if not province:
            raise ValueError(f"Unknown province code: {row['province_code']}")
        WasteFacility.objects.create(
            province=province,
            name=row['name'].strip(),
            facility_type=row.get('facility_type', 'landfill').strip(),
            commissioned_date=_parse_date(row['record_date']),
            capacity_tons=row.get('capacity_tons') or None,
            operator=row.get('operator', ''),
            status=row.get('status', 'operational').strip(),
        )
        count += 1
    return count


def _import_waste_collections(rows):
    count = 0
    for row in rows:
        province = _get_province(row['province_code'])
        if not province:
            raise ValueError(f"Unknown province code: {row['province_code']}")
        category = WasteCategory.objects.filter(
            code__iexact=row['category_code'].strip()
        ).first()
        if not category:
            raise ValueError(f"Unknown category code: {row['category_code']}")
        WasteCollection.objects.create(
            province=province,
            category=category,
            collection_date=_parse_date(row['collection_date']),
            quantity_tons=Decimal(str(row['quantity_tons'])),
            location_description=row.get('location_description', ''),
        )
        count += 1
    return count


def _import_complaints(rows):
    count = 0
    for row in rows:
        province = _get_province(row['province_code'])
        if not province:
            raise ValueError(f"Unknown province code: {row['province_code']}")
        PublicComplaint.objects.create(
            province=province,
            complaint_type=row.get('complaint_type', 'other').strip(),
            description=row['description'].strip(),
            reported_date=_parse_date(row['reported_date']),
            status=row.get('status', 'received').strip(),
        )
        count += 1
    return count


def _import_gis_locations(rows):
    count = 0
    for row in rows:
        province = _get_province(row['province_code'])
        if not province:
            raise ValueError(f"Unknown province code: {row['province_code']}")
        if not row.get('latitude') or not row.get('longitude'):
            raise ValueError('latitude and longitude are required for GIS locations')
        GISLocation.objects.create(
            province=province,
            location_name=row['location_name'].strip(),
            location_type=row.get('location_type', 'other').strip(),
            latitude=Decimal(str(row['latitude'])),
            longitude=Decimal(str(row['longitude'])),
            risk_level=row.get('risk_level', 'low').strip() or 'low',
        )
        count += 1
    return count


def generate_export_csv(template_code, province=None):
    """Export module data as ECD-standard CSV, optionally scoped to one province."""
    meta = ECD_TEMPLATES.get(template_code)
    if not meta:
        raise ValueError(f'Unknown template: {template_code}')
    if province and template_code in NATIONAL_ONLY_TEMPLATES:
        raise ValueError('This export is restricted to national administrators.')
    if province and not template_has_province_column(template_code):
        raise ValueError('This export template is not province-scoped.')

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(meta['columns'])
    row_count = 0

    if template_code == 'provinces':
        qs = Province.objects.all()
        if province:
            qs = qs.filter(pk=province.pk)
        for obj in qs:
            writer.writerow([obj.name, obj.code, obj.description, obj.is_active])
            row_count += 1
    elif template_code == 'waste_categories':
        for obj in WasteCategory.objects.all():
            writer.writerow([obj.name, obj.code, obj.description, obj.is_active])
            row_count += 1
    elif template_code == 'waste_facilities':
        qs = WasteFacility.objects.select_related('province').all()
        if province:
            qs = qs.filter(province=province)
        for obj in qs:
            writer.writerow([
                obj.province.code, obj.name, obj.facility_type,
                obj.commissioned_date.isoformat(), obj.capacity_tons or '', obj.operator, obj.status,
            ])
            row_count += 1
    elif template_code == 'waste_collections':
        qs = WasteCollection.objects.select_related('province', 'category').all()
        if province:
            qs = qs.filter(province=province)
        for obj in qs:
            writer.writerow([
                obj.province.code, obj.category.code,
                obj.collection_date.isoformat(), obj.quantity_tons,
                obj.location_description,
            ])
            row_count += 1
    elif template_code == 'complaints':
        qs = PublicComplaint.objects.select_related('province').all()
        if province:
            qs = qs.filter(province=province)
        for obj in qs:
            writer.writerow([
                obj.province.code, obj.complaint_type, obj.description,
                obj.reported_date.isoformat(), obj.status,
            ])
            row_count += 1
    elif template_code == 'gis_locations':
        qs = GISLocation.objects.select_related('province').all()
        if province:
            qs = qs.filter(province=province)
        for obj in qs:
            writer.writerow([
                obj.province.code, obj.location_name, obj.location_type,
                obj.latitude or '', obj.longitude or '', obj.risk_level,
            ])
            row_count += 1

    return output.getvalue(), row_count
