from rest_framework import serializers

from Fci_App.models import Crop, Crop_register, Transaction


class Crop_registerSerializer(serializers.ModelSerializer):
    msp = serializers.SerializerMethodField()
    offers_pending = serializers.SerializerMethodField()

    class Meta:
        model = Crop_register
        fields = [
            "id",
            "farmer",
            "farmer_name",
            "farmer_city",
            "name",
            "quantity",
            "dealer_type",
            "status",
            "created_at",
            "msp",
            "offers_pending",
        ]
        read_only_fields = ["farmer", "farmer_name", "farmer_city", "status", "created_at"]

    def _msp_map(self):
        cache = self.context.setdefault("_msp_map", None)
        if cache is None:
            cache = {name.lower(): msp for name, msp in Crop.objects.values_list("name", "msp")}
            self.context["_msp_map"] = cache
        return cache

    def get_msp(self, obj):
        return self._msp_map().get(obj.name.lower())

    def get_offers_pending(self, obj):
        annotated = getattr(obj, "pending_count", None)
        if annotated is not None:
            return annotated
        return obj.transactions.filter(status=Transaction.WAITING).count()

    def validate_name(self, value):
        crop = Crop.objects.filter(name__iexact=value.strip()).first()
        if not crop:
            raise serializers.ValidationError("Unknown crop. Pick one from the MSP list.")
        return crop.name

    def validate_quantity(self, value):
        if value <= 0:
            raise serializers.ValidationError("Quantity must be more than 0 quintals.")
        if value > 100000:
            raise serializers.ValidationError("Quantity looks too large.")
        return value
