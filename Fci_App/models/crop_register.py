from django.db import models
from django.utils import timezone

from .user import User


class Crop_register(models.Model):
    """A farmer's listing of produce for sale (quantity in quintals)."""

    PRIVATE, GOVT, BOTH = "p", "g", "b"
    register_option = [
        (PRIVATE, "private"),
        (GOVT, "govt"),
        (BOTH, "both"),
    ]

    OPEN, SOLD, WITHDRAWN = "open", "sold", "withdrawn"
    STATUS_CHOICES = [(OPEN, "Open"), (SOLD, "Sold"), (WITHDRAWN, "Withdrawn")]

    farmer = models.ForeignKey(User, on_delete=models.CASCADE, related_name="crop_registered")
    name = models.CharField(max_length=60)
    quantity = models.PositiveIntegerField(help_text="Quantity in quintals")
    farmer_city = models.CharField(max_length=100)
    farmer_name = models.CharField(max_length=60)
    dealer_type = models.CharField(max_length=10, choices=register_option)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default=OPEN)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "crop listing"

    def __str__(self):
        return f"{self.name} x {self.quantity} qtl by {self.farmer_name} ({self.status})"

    def accepts_dealer(self, dealer_type):
        if self.dealer_type == self.BOTH:
            return True
        return (self.dealer_type == self.PRIVATE and dealer_type == "private") or (
            self.dealer_type == self.GOVT and dealer_type == "govt"
        )
