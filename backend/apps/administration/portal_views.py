from rest_framework.decorators import api_view
from rest_framework.response import Response

from apps.portal_structure import PORTAL_STRUCTURE


@api_view(['GET'])
def portal_structure(request):
    """Return the official portal system structure."""
    return Response(PORTAL_STRUCTURE)
