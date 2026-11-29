from django.conf import settings
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from Fci_App.authentication import make_token
from Fci_App.models import User
from Fci_App.serializers import UserSerializer

DEMO_IDS = ["KISAAN001", "FCI001", "TRADER001"]


def auth_payload(user):
    data = UserSerializer(user).data
    # Flat fields kept for backwards compatibility with the first app version.
    return {"status": "success", "token": make_token(user), "user": data, **data}


class LoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request, *args, **kwargs):
        user_id = str(request.data.get("id", "")).strip()
        password = str(request.data.get("password", ""))
        if not user_id or not password:
            return Response(
                {"status": "error", "message": "Enter your ID and password."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user = User.objects.filter(pk=user_id).first()
        if user is None or not user.check_password(password):
            return Response(
                {"status": "error", "message": "Incorrect ID or password."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response(auth_payload(user), status=status.HTTP_200_OK)


class RegisterView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request, *args, **kwargs):
        serializer = UserSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(auth_payload(user), status=status.HTTP_201_CREATED)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class HealthView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        demo = settings.SEED_DEMO and User.objects.filter(pk__in=DEMO_IDS).count() == len(DEMO_IDS)
        return Response(
            {
                "status": "ok",
                "database": settings.DATABASES["default"]["ENGINE"].rsplit(".", 1)[-1],
                "persistent": settings.PERSISTENT_DATABASE,
                "demo": demo,
            }
        )
