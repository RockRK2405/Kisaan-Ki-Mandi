from rest_framework import mixins, viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from Fci_App.authentication import make_token
from Fci_App.models import User
from Fci_App.serializers import UserPublicSerializer, UserSerializer


class UserViewSet(mixins.CreateModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    """Registration (POST, open) and public profile lookup (GET, logged in)."""

    queryset = User.objects.all()

    def get_permissions(self):
        if self.action == "create":
            return [AllowAny()]
        return [IsAuthenticated()]

    def get_serializer_class(self):
        if self.action == "create":
            return UserSerializer
        return UserPublicSerializer

    def create(self, request, *args, **kwargs):
        response = super().create(request, *args, **kwargs)
        user = User.objects.get(pk=response.data["id"])
        response.data = {**response.data, "token": make_token(user)}
        return response

    def list(self, request, *args, **kwargs):
        return Response(UserPublicSerializer(request.user).data)
