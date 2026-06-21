from django.http import HttpResponse, JsonResponse
from django.views.decorators.http import require_GET

from apps.geography.models import Province


def _root_payload(request):
    sample_province = Province.objects.filter(is_active=True).order_by('name').first()
    sample = None
    if sample_province:
        sample = {
            'type': 'province',
            'id': sample_province.id,
            'name': sample_province.name,
            'code': sample_province.code,
            'description': sample_province.description or '',
        }

    return {
        'service': 'Waste Management Database API',
        'organization': 'Environment and Conservation Division (ECD), Solomon Islands',
        'version': '1.0',
        'sample': sample,
        'endpoints': {
            'admin': request.build_absolute_uri('/admin/'),
            'auth': request.build_absolute_uri('/api/auth/'),
            'geography': request.build_absolute_uri('/api/geography/'),
            'projects': request.build_absolute_uri('/api/projects/'),
            'portal': 'http://localhost:5000/',
        },
        'note': (
            'Use the staff portal at http://localhost:5000/ for the web UI. '
            'Django Admin is at /admin/.'
        ),
    }


@require_GET
def api_root(request):
    """Landing page for the waste management API (GET /)."""
    payload = _root_payload(request)

    accept = request.headers.get('Accept', '')
    if 'application/json' in accept and 'text/html' not in accept:
        return JsonResponse(payload)

    sample = payload['sample']
    if sample:
        sample_block = f"""
        <h2>Sample record</h2>
        <table>
          <tr><th>Type</th><td>{sample['type']}</td></tr>
          <tr><th>Name</th><td>{sample['name']}</td></tr>
          <tr><th>Code</th><td>{sample['code']}</td></tr>
          <tr><th>Description</th><td>{sample['description'] or '—'}</td></tr>
        </table>
        """
    else:
        sample_block = """
        <p class="muted">No sample data yet. Run:
          <code>python manage.py seed_data</code>
        </p>
        """

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Waste Management Database API</title>
  <style>
    body {{ font-family: system-ui, sans-serif; max-width: 42rem; margin: 2rem auto; padding: 0 1rem; color: #1a1a1a; }}
    h1 {{ font-size: 1.5rem; }}
    a {{ color: #0b5; }}
    table {{ border-collapse: collapse; width: 100%; margin: 1rem 0; }}
    th, td {{ border: 1px solid #ccc; padding: 0.5rem; text-align: left; }}
    th {{ background: #f5f5f5; width: 8rem; }}
    ul {{ line-height: 1.8; }}
    .muted {{ color: #666; }}
    code {{ background: #f0f0f0; padding: 0.1rem 0.35rem; border-radius: 3px; }}
  </style>
</head>
<body>
  <h1>{payload['service']}</h1>
  <p>{payload['organization']}</p>
  <p class="muted">{payload['note']}</p>
  <h2>Quick links</h2>
  <ul>
    <li><a href="{payload['endpoints']['admin']}">Django Admin</a></li>
    <li><a href="{payload['endpoints']['portal']}">Staff Portal (port 5000)</a></li>
    <li><a href="{payload['endpoints']['geography']}">Geography API</a></li>
    <li><a href="{payload['endpoints']['projects']}">Projects API</a></li>
  </ul>
  {sample_block}
</body>
</html>"""
    return HttpResponse(html)
