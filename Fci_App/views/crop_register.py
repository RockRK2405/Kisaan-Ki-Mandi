from django.db import transaction as db_transaction
from django.db.models import Count, Q
from rest_framework import status, viewsets
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from Fci_App.models import Crop_register, Transaction
from Fci_App.serializers import Crop_registerSerializer

DEALER_LISTING_TYPES = {"private": ["p", "b"], "govt": ["g", "b"]}


class Crop_registerViewSet(viewsets.ModelViewSet):
    """
    Crop listings.

    Farmers see and manage their own listings. Dealers see open listings that
    accept their dealer type, optionally filtered with ?city= and ?crop=.
    """

    serializer_class = Crop_registerSerializer
    queryset = Crop_register.objects.all()

    def get_queryset(self):
        user = self.request.user
        params = self.request.query_params
        qs = Crop_register.objects.annotate(
            pending_count=Count("transactions", filter=Q(transactions__status=Transaction.WAITING))
        )
        if user.is_farmer:
            qs = qs.filter(farmer=user)
            if params.get("status"):
                qs = qs.filter(status=params["status"])
        else:
            qs = qs.filter(
                status=Crop_register.OPEN,
                dealer_type__in=DEALER_LISTING_TYPES.get(user.dealer_type, []),
            )
            city = params.get("city")
            if city and city.lower() != "all":
                qs = qs.filter(farmer_city__iexact=city)
        if params.get("crop"):
            qs = qs.filter(name__iexact=params["crop"])
        return qs.select_related("farmer")

    def perform_create(self, serializer):
        user = self.request.user
        if not user.is_farmer:
            raise PermissionDenied("Only farmers can list crops for sale.")
        serializer.save(farmer=user, farmer_city=user.city, farmer_name=user.display_name)

    def perform_update(self, serializer):
        listing = serializer.instance
        if listing.farmer_id != self.request.user.pk:
            raise PermissionDenied("You can only edit your own listings.")
        if listing.status != Crop_register.OPEN:
            raise ValidationError("Only open listings can be edited.")
        serializer.save()

    def destroy(self, request, *args, **kwargs):
        """Withdraw a listing (soft delete) and reject its pending offers."""
        listing = self.get_object()
        if listing.farmer_id != request.user.pk:
            raise PermissionDenied("You can only withdraw your own listings.")
        if listing.status != Crop_register.OPEN:
            raise ValidationError("This listing is already sold or withdrawn.")
        with db_transaction.atomic():
            listing.status = Crop_register.WITHDRAWN
            listing.save(update_fields=["status"])
            listing.transactions.filter(status=Transaction.WAITING).update(status=Transaction.REJECTED)
        return Response(status=status.HTTP_204_NO_CONTENT)
