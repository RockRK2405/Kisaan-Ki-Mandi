from django.db import models
from django.utils import timezone

from .crop_register import Crop_register
from .user import User


class Transaction(models.Model):
    """A dealer's offer on a listing and the resulting deal lifecycle."""

    WAITING = "waiting_for_farmer"
    REJECTED = "rejected"
    CANCELLED = "cancelled"
    DEAL_DONE = "deal_done"
    DELIVERED = "delivered"
    PAYMENT_DONE = "payment_done"
    LATE = "late"

    STATUS_CHOICES = [
        (WAITING, "Waiting for Farmer"),
        (REJECTED, "Rejected"),
        (CANCELLED, "Cancelled"),
        (DEAL_DONE, "Deal Done"),
        (DELIVERED, "Delivered"),
        (PAYMENT_DONE, "Payment Done"),
        (LATE, "Late"),
    ]

    # Allowed status changes, per role.
    FARMER_TRANSITIONS = {WAITING: {DEAL_DONE, REJECTED}}
    DEALER_TRANSITIONS = {
        WAITING: {CANCELLED},
        DEAL_DONE: {DELIVERED},
        DELIVERED: {PAYMENT_DONE},
        LATE: {DELIVERED},
    }

    farmer = models.ForeignKey(User, on_delete=models.CASCADE, related_name="transactions_as_farmer")
    dealer = models.ForeignKey(User, on_delete=models.CASCADE, related_name="transactions_as_dealer")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=WAITING)
    price = models.PositiveIntegerField(help_text="Offer price, ₹ per quintal")
    crop_register = models.ForeignKey(Crop_register, on_delete=models.CASCADE, related_name="transactions")
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return (
            f"Transaction: {self.pk} - Farmer: {self.farmer.username} - "
            f"Dealer: {self.dealer.username} - Status: {self.status}"
        )

    @property
    def total(self):
        return self.price * self.crop_register.quantity
