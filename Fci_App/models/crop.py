from django.db import models


class Crop(models.Model):
    """A crop with its Minimum Support Price (MSP) in rupees per quintal."""

    SEASONS = [("kharif", "Kharif"), ("rabi", "Rabi"), ("other", "Other")]

    name = models.CharField(max_length=60, unique=True)
    msp = models.PositiveIntegerField(help_text="Minimum Support Price, ₹ per quintal")
    season = models.CharField(max_length=10, choices=SEASONS, default="other")

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} (₹{self.msp}/qtl)"
