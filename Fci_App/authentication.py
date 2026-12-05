"""Stateless signed-token authentication for the mobile/web clients."""

from django.conf import settings
from django.core import signing
from rest_framework import authentication, exceptions

from Fci_App.models import User

SALT = "kisaan-ki-mandi.auth"


def make_token(user):
    return signing.dumps({"id": user.pk}, salt=SALT)


class SignedTokenAuthentication(authentication.BaseAuthentication):
    keywords = ("Token", "Bearer")

    def authenticate(self, request):
        header = authentication.get_authorization_header(request).split()
        if not header or header[0].decode().lower() not in {k.lower() for k in self.keywords}:
            return None
        if len(header) != 2:
            raise exceptions.AuthenticationFailed("Invalid authorization header.")
        token = header[1].decode()
        try:
            payload = signing.loads(token, salt=SALT, max_age=settings.AUTH_TOKEN_MAX_AGE)
        except signing.SignatureExpired:
            raise exceptions.AuthenticationFailed("Session expired, please log in again.")
        except signing.BadSignature:
            raise exceptions.AuthenticationFailed("Invalid session, please log in again.")
        try:
            user = User.objects.get(pk=payload.get("id"))
        except User.DoesNotExist:
            raise exceptions.AuthenticationFailed("Account no longer exists.")
        return (user, token)

    def authenticate_header(self, request):
        return "Token"
