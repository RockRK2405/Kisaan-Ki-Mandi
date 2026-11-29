from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from Fci_App.models import Crop
from Fci_App.serializers import CropSerializer


class CropViewSet(viewsets.ReadOnlyModelViewSet):
    """MSP list. Crops and prices are managed from the Django admin."""

    queryset = Crop.objects.all()
    serializer_class = CropSerializer
    permission_classes = [AllowAny]
    authentication_classes = []
    pagination_class = None
