from django.core.management.base import BaseCommand
from django.db import transaction

from Fci_App.models import Crop_register, Transaction, User

DEMO_USERS = [
    dict(id="KISAAN001", username="Ramesh Patil", role="farmer", dealer_type="farmer",
         city="Nashik", state="Maharashtra", phone="9876543210", password="kisaan123"),
    dict(id="KISAAN002", username="Sunita Devi", role="farmer", dealer_type="farmer",
         city="Nashik", state="Maharashtra", phone="9876501234", password="kisaan123"),
    dict(id="FCI001", username="FCI Nashik Depot", role="dealer", dealer_type="govt",
         city="Nashik", state="Maharashtra", phone="9822000111", password="dealer123",
         storage_capacity=5000),
    dict(id="TRADER001", username="Shree Agro Traders", role="dealer", dealer_type="private",
         city="Nashik", state="Maharashtra", phone="9822000222", password="dealer123",
         storage_capacity=800),
]

# (farmer, crop, quintals, buyer type, status)
DEMO_LISTINGS = [
    ("KISAAN001", "Wheat", 40, "b", "open"),
    ("KISAAN001", "Soybean", 25, "p", "open"),
    ("KISAAN001", "Tur (Arhar)", 12, "b", "sold"),
    ("KISAAN002", "Paddy", 60, "g", "open"),
    ("KISAAN002", "Gram", 15, "b", "open"),
    ("KISAAN002", "Moong", 8, "p", "sold"),
    ("KISAAN002", "Maize", 30, "b", "open"),
]

# (listing index, dealer, price/qtl, status)
DEMO_DEALS = [
    (1, "TRADER001", 5150, "waiting_for_farmer"),
    (0, "TRADER001", 2500, "waiting_for_farmer"),
    (2, "FCI001", 7550, "deal_done"),
    (5, "TRADER001", 9000, "payment_done"),
]


class Command(BaseCommand):
    help = "Create demo farmer/dealer accounts with sample listings and deals (idempotent)."

    def handle(self, *args, **options):
        if User.objects.filter(pk__in=[u["id"] for u in DEMO_USERS]).exists():
            if options.get("verbosity", 1) > 0:
                self.stdout.write("Demo data already present.")
            return
        with transaction.atomic():
            users = {}
            for data in DEMO_USERS:
                data = dict(data)
                password = data.pop("password")
                user = User(**data)
                user.set_password(password)
                user.save()
                users[user.id] = user
            listings = []
            for farmer_id, crop, qty, dealer_type, status in DEMO_LISTINGS:
                farmer = users[farmer_id]
                listings.append(
                    Crop_register.objects.create(
                        farmer=farmer, name=crop, quantity=qty, dealer_type=dealer_type,
                        farmer_city=farmer.city, farmer_name=farmer.display_name, status=status,
                    )
                )
            for index, dealer_id, price, status in DEMO_DEALS:
                listing = listings[index]
                Transaction.objects.create(
                    farmer=listing.farmer, dealer=users[dealer_id], crop_register=listing,
                    price=price, status=status,
                )
        if options.get("verbosity", 1) > 0:
            self.stdout.write(self.style.SUCCESS("Demo data created."))
