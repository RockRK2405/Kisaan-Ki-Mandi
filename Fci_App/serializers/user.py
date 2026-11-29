import re

from rest_framework import serializers

from Fci_App.models import User

ID_PATTERN = re.compile(r"^[A-Za-z0-9_\-]{3,60}$")


class UserSerializer(serializers.ModelSerializer):
    """Full profile of the logged-in user; also used for registration."""

    password = serializers.CharField(write_only=True, min_length=6, max_length=128)
    display_name = serializers.CharField(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "display_name",
            "password",
            "phone",
            "city",
            "state",
            "role",
            "dealer_type",
            "storage_capacity",
            "date_joined",
        ]
        read_only_fields = ["date_joined"]
        extra_kwargs = {"dealer_type": {"required": False}}

    def validate_id(self, value):
        value = value.strip()
        if not ID_PATTERN.match(value):
            raise serializers.ValidationError(
                "Use 3-60 letters, numbers, '-' or '_' (no spaces)."
            )
        return value

    def validate_username(self, value):
        value = " ".join(value.split())
        if len(value) < 2:
            raise serializers.ValidationError("Please enter your full name.")
        return value

    def validate_phone(self, value):
        value = re.sub(r"[\s\-]", "", value or "")
        if value and not re.fullmatch(r"\+?\d{10,13}", value):
            raise serializers.ValidationError("Enter a valid 10-digit mobile number.")
        return value

    def validate(self, attrs):
        role = attrs.get("role", getattr(self.instance, "role", None))
        if role == User.FARMER:
            attrs["dealer_type"] = "farmer"
            attrs["storage_capacity"] = 0
        elif role == User.DEALER:
            dealer_type = attrs.get("dealer_type", getattr(self.instance, "dealer_type", None))
            if dealer_type not in {"private", "govt"}:
                raise serializers.ValidationError(
                    {"dealer_type": "Dealers must be either 'private' or 'govt'."}
                )
        for field in ("city", "state"):
            if field in attrs:
                attrs[field] = " ".join(attrs[field].split()).title()
        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)
        validated_data.pop("id", None)
        validated_data.pop("role", None)
        for key, value in validated_data.items():
            setattr(instance, key, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


class UserPublicSerializer(serializers.ModelSerializer):
    """What other parties of a deal can see about a user."""

    display_name = serializers.CharField(read_only=True)

    class Meta:
        model = User
        fields = ["id", "username", "display_name", "phone", "city", "state", "role", "dealer_type"]
