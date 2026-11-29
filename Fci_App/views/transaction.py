from django.db import transaction as db_transaction
from django.db.models import Q
from rest_framework import status, viewsets
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response

from Fci_App.models import Crop, Crop_register, Transaction
from Fci_App.serializers import (
    TransactionSerializer,
    TransactionStatusSerializer,
    TransactionVerboseSerializer,
)


class TransactionViewSet(viewsets.ModelViewSet):
    """
    Offers and deals between dealers and farmers.

    * Dealers POST {crop_register, price} to make an offer (govt dealers buy at MSP,
      private dealers may offer MSP or more).
    * Farmers PATCH {status: deal_done | rejected} to answer an offer.
    * Dealers PATCH {status: cancelled | delivered | payment_done} to progress a deal.
    """

    http_method_names = ["get", "post", "patch", "put", "head", "options"]
    queryset = Transaction.objects.all()

    def get_serializer_class(self):
        if self.action == "create":
            return TransactionSerializer
        return TransactionVerboseSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Transaction.objects.filter(Q(farmer=user) | Q(dealer=user)).select_related(
            "farmer", "dealer", "crop_register"
        )
        wanted = self.request.query_params.get("status")
        if wanted:
            qs = qs.filter(status__in=wanted.split(","))
        return qs

    def create(self, request, *args, **kwargs):
        dealer = request.user
        if not dealer.is_dealer:
            raise PermissionDenied("Only dealers can make offers.")
        serializer = TransactionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        listing = serializer.validated_data["crop_register"]

        if listing.status != Crop_register.OPEN:
            raise ValidationError({"detail": "This crop is no longer available."})
        if not listing.accepts_dealer(dealer.dealer_type):
            raise ValidationError({"detail": "The farmer is not selling this crop to your dealer type."})
        if listing.transactions.filter(dealer=dealer, status=Transaction.WAITING).exists():
            raise ValidationError({"detail": "You already have a pending offer on this crop."})

        crop = Crop.objects.filter(name__iexact=listing.name).first()
        msp = crop.msp if crop else 0
        price = serializer.validated_data.get("price") or msp
        if dealer.dealer_type == "govt":
            price = msp  # Government procurement happens at MSP.
        elif price < msp:
            raise ValidationError({"price": f"Offer must be at least the MSP of ₹{msp} per quintal."})
        if price <= 0:
            raise ValidationError({"price": "Enter a valid price."})

        trans = Transaction.objects.create(
            farmer=listing.farmer,
            dealer=dealer,
            crop_register=listing,
            price=price,
            status=Transaction.WAITING,
        )
        data = TransactionVerboseSerializer(trans, context=self.get_serializer_context()).data
        return Response(data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        trans = self.get_object()
        serializer = TransactionStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_status = serializer.validated_data["status"]
        user = request.user

        if trans.status == new_status:
            return Response(TransactionVerboseSerializer(trans).data)

        if user.pk == trans.farmer_id:
            allowed = Transaction.FARMER_TRANSITIONS.get(trans.status, set())
        elif user.pk == trans.dealer_id:
            allowed = Transaction.DEALER_TRANSITIONS.get(trans.status, set())
        else:
            raise PermissionDenied("This deal does not belong to you.")
        if new_status not in allowed:
            raise ValidationError(
                {"detail": f"Cannot change a deal from '{trans.get_status_display()}' to '{new_status}'."}
            )

        with db_transaction.atomic():
            if new_status == Transaction.DEAL_DONE:
                listing = Crop_register.objects.select_for_update().get(pk=trans.crop_register_id)
                if listing.status != Crop_register.OPEN:
                    raise ValidationError({"detail": "This crop has already been sold or withdrawn."})
                listing.status = Crop_register.SOLD
                listing.save(update_fields=["status"])
                listing.transactions.filter(status=Transaction.WAITING).exclude(pk=trans.pk).update(
                    status=Transaction.REJECTED
                )
            trans.status = new_status
            trans.save(update_fields=["status", "updated_at"])

        trans.refresh_from_db()
        return Response(TransactionVerboseSerializer(trans).data)
