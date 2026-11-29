from django.db import migrations

# Minimum Support Prices (₹ per quintal) announced by the Government of India
# for Kharif 2024-25 and Rabi 2025-26. Update them any time from the admin.
CROPS = [
    ("Paddy", 2300, "kharif"),
    ("Jowar", 3371, "kharif"),
    ("Bajra", 2625, "kharif"),
    ("Ragi", 4290, "kharif"),
    ("Maize", 2225, "kharif"),
    ("Tur (Arhar)", 7550, "kharif"),
    ("Moong", 8682, "kharif"),
    ("Urad", 7400, "kharif"),
    ("Groundnut", 6783, "kharif"),
    ("Sunflower Seed", 7280, "kharif"),
    ("Soybean", 4892, "kharif"),
    ("Sesamum", 9267, "kharif"),
    ("Cotton", 7121, "kharif"),
    ("Wheat", 2425, "rabi"),
    ("Barley", 1980, "rabi"),
    ("Gram", 5650, "rabi"),
    ("Masur (Lentil)", 6700, "rabi"),
    ("Mustard", 5950, "rabi"),
    ("Safflower", 5940, "rabi"),
]


def seed(apps, schema_editor):
    Crop = apps.get_model("Fci_App", "Crop")
    for name, msp, season in CROPS:
        Crop.objects.update_or_create(name=name, defaults={"msp": msp, "season": season})


def unseed(apps, schema_editor):
    Crop = apps.get_model("Fci_App", "Crop")
    Crop.objects.filter(name__in=[c[0] for c in CROPS]).delete()


class Migration(migrations.Migration):
    dependencies = [("Fci_App", "0001_initial")]
    operations = [migrations.RunPython(seed, unseed)]
