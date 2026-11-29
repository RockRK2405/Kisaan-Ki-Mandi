from rest_framework import serializers

from Fci_App.models import Transaction

from .crop_register import Crop_registerSerializer
from .user import UserPublicSerializer


class TransactionSerializer(serializers.ModelSerializer):
    """Write serializer: a dealer creates an offer on a listing."""

    price = serializers.IntegerField(min_value=1, required=False)

    class Meta:
        model = Transaction
        fields = ["id", "crop_register", "price", "status", "farmer", "dealer", "created_at"]
        read_only_fields = ["status", "farmer", "dealer", "created_at"]


class TransactionVerboseSerializer(serializers.ModelSerializer):
    dealer = UserPublicSerializer(read_only=True)
    farmer = UserPublicSerializer(read_only=True)
    crop_register = Crop_registerSerializer(read_only=True)
    total = serializers.IntegerField(read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Transaction
        fields = [
            "id",
            "dealer",
            "farmer",
            "status",
            "status_display",
            "price",
            "total",
            "crop_register",
            "created_at",
            "updated_at",
        ]


class TransactionStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Transaction.STATUS_CHOICES)
