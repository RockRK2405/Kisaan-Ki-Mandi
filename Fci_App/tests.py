from django.core.management import call_command
from rest_framework.test import APITestCase

from Fci_App.models import Crop_register, Transaction, User


class MandiFlowTests(APITestCase):
    def setUp(self):
        self.farmer = self.register("F100", "Asha Kumari", "farmer", city="Pune")
        self.govt = self.register("G100", "FCI Pune", "dealer", dealer_type="govt", city="Pune")
        self.trader = self.register("P100", "Pune Traders", "dealer", dealer_type="private", city="pune")

    def register(self, uid, name, role, dealer_type=None, city="Pune"):
        payload = {"id": uid, "username": name, "password": "secret123", "city": city,
                   "state": "Maharashtra", "role": role}
        if dealer_type:
            payload["dealer_type"] = dealer_type
        res = self.client.post("/api/auth/register/", payload, format="json")
        self.assertEqual(res.status_code, 201, res.data)
        self.assertNotIn("password", res.data["user"])
        return res.data["token"]

    def as_user(self, token):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")

    def test_password_is_hashed_and_login_works(self):
        self.assertTrue(User.objects.get(pk="F100").password.startswith("pbkdf2_"))
        bad = self.client.post("/api/login/", {"id": "F100", "password": "nope"}, format="json")
        self.assertEqual(bad.status_code, 400)
        missing = self.client.post("/api/login/", {"id": "ghost", "password": "x"}, format="json")
        self.assertEqual(missing.status_code, 400)
        ok = self.client.post("/api/login/", {"id": "F100", "password": "secret123"}, format="json")
        self.assertEqual(ok.status_code, 200)
        self.assertEqual(ok.data["role"], "farmer")

    def test_requires_auth(self):
        self.assertEqual(self.client.get("/api/listings/").status_code, 401)
        self.assertEqual(self.client.get("/api/crops/").status_code, 200)

    def test_full_deal_lifecycle(self):
        self.as_user(self.farmer)
        res = self.client.post("/api/listings/", {"name": "wheat", "quantity": 10, "dealer_type": "b"}, format="json")
        self.assertEqual(res.status_code, 201, res.data)
        listing_id = res.data["id"]
        self.assertEqual(res.data["name"], "Wheat")
        self.assertEqual(res.data["msp"], 2425)

        # Private dealer must offer at least MSP.
        self.as_user(self.trader)
        self.assertEqual(len(self.client.get("/api/listings/?city=Pune").data), 1)
        low = self.client.post("/api/transactions/", {"crop_register": listing_id, "price": 100}, format="json")
        self.assertEqual(low.status_code, 400)
        offer = self.client.post("/api/transactions/", {"crop_register": listing_id, "price": 2600}, format="json")
        self.assertEqual(offer.status_code, 201, offer.data)
        self.assertEqual(offer.data["total"], 26000)

        # Govt dealer always buys at MSP.
        self.as_user(self.govt)
        govt_offer = self.client.post("/api/transactions/", {"crop_register": listing_id, "price": 9999}, format="json")
        self.assertEqual(govt_offer.data["price"], 2425)

        # Dealer cannot accept on the farmer's behalf.
        self.as_user(self.trader)
        nope = self.client.patch(f"/api/transactions/{offer.data['id']}/", {"status": "deal_done"}, format="json")
        self.assertEqual(nope.status_code, 400)

        # Farmer accepts the private offer -> listing sold, govt offer auto-rejected.
        self.as_user(self.farmer)
        self.assertEqual(len(self.client.get("/api/transactions/?status=waiting_for_farmer").data), 2)
        acc = self.client.patch(f"/api/transactions/{offer.data['id']}/", {"status": "deal_done"}, format="json")
        self.assertEqual(acc.status_code, 200, acc.data)
        self.assertEqual(Crop_register.objects.get(pk=listing_id).status, "sold")
        self.assertEqual(Transaction.objects.get(pk=govt_offer.data["id"]).status, "rejected")

        # Dealer progresses the deal.
        self.as_user(self.trader)
        for step in ("delivered", "payment_done"):
            r = self.client.patch(f"/api/transactions/{offer.data['id']}/", {"status": step}, format="json")
            self.assertEqual(r.status_code, 200, r.data)
        self.assertEqual(len(self.client.get("/api/listings/").data), 0)

    def test_listing_visibility_by_dealer_type(self):
        self.as_user(self.farmer)
        self.client.post("/api/listings/", {"name": "Paddy", "quantity": 5, "dealer_type": "g"}, format="json")
        self.as_user(self.trader)
        self.assertEqual(len(self.client.get("/api/listings/").data), 0)
        self.as_user(self.govt)
        self.assertEqual(len(self.client.get("/api/listings/").data), 1)

    def test_withdraw_listing(self):
        self.as_user(self.farmer)
        lid = self.client.post("/api/listings/", {"name": "Maize", "quantity": 5, "dealer_type": "b"}, format="json").data["id"]
        self.assertEqual(self.client.delete(f"/api/listings/{lid}/").status_code, 204)
        self.assertEqual(Crop_register.objects.get(pk=lid).status, "withdrawn")

    def test_seed_demo_and_health(self):
        call_command("seed_demo", verbosity=0)
        call_command("seed_demo", verbosity=0)
        self.assertEqual(User.objects.filter(pk="KISAAN001").count(), 1)
        res = self.client.get("/api/health/")
        self.assertEqual(res.data["status"], "ok")
        self.assertTrue(res.data["demo"])
