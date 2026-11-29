from django.contrib.auth.hashers import check_password, identify_hasher, make_password
from django.db import models
from django.utils import timezone


class User(models.Model):
    """A farmer or dealer using the mandi. `id` is the Kisaan ID / Dealer ID."""

    FARMER = "farmer"
    DEALER = "dealer"
    user_roles = [(FARMER, "farmer"), (DEALER, "dealer")]

    dealer_types = [
        ("private", "private"),
        ("govt", "govt"),
        ("farmer", "farmer"),
    ]

    id = models.CharField(max_length=60, primary_key=True)
    username = models.CharField(max_length=60)
    password = models.CharField(max_length=128)
    phone = models.CharField(max_length=15, blank=True, default="")
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    role = models.CharField(max_length=50, choices=user_roles)
    dealer_type = models.CharField(max_length=50, choices=dealer_types)
    storage_capacity = models.PositiveIntegerField(
        default=0, help_text="Warehouse capacity in quintals (dealers only)"
    )
    date_joined = models.DateTimeField(default=timezone.now)

    # Lets DRF treat this model as an authenticated principal.
    is_authenticated = True
    is_anonymous = False

    class Meta:
        ordering = ["username"]

    def __str__(self):
        return f"{self.display_name} ({self.id}, {self.role})"

    @property
    def display_name(self):
        return self.username.replace("_", " ").strip()

    @property
    def is_farmer(self):
        return self.role == self.FARMER

    @property
    def is_dealer(self):
        return self.role == self.DEALER

    def set_password(self, raw_password):
        self.password = make_password(raw_password)

    def check_password(self, raw_password):
        try:
            identify_hasher(self.password)
        except ValueError:
            # Legacy plaintext password from the first version: upgrade on login.
            if raw_password == self.password:
                self.set_password(raw_password)
                self.save(update_fields=["password"])
                return True
            return False
        return check_password(raw_password, self.password)
