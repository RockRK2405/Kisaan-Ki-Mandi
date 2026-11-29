from django.urls import include, path
from rest_framework import routers

from Fci_App.views.auth import HealthView, LoginView, MeView, RegisterView
from Fci_App.views.crop import CropViewSet
from Fci_App.views.crop_register import Crop_registerViewSet
from Fci_App.views.transaction import TransactionViewSet
from Fci_App.views.user import UserViewSet

router = routers.DefaultRouter()
router.register("users", UserViewSet)
router.register("crops", CropViewSet)
router.register("listings", Crop_registerViewSet, basename="listing")
router.register("crop_registers", Crop_registerViewSet, basename="crop_register")
router.register("transactions", TransactionViewSet, basename="transaction")
router.register("readonly", TransactionViewSet, basename="transaction-readonly")

urlpatterns = [
    path("", include(router.urls)),
    path("health/", HealthView.as_view()),
    path("login/", LoginView.as_view()),
    path("auth/login/", LoginView.as_view()),
    path("auth/register/", RegisterView.as_view()),
    path("auth/me/", MeView.as_view()),
]
