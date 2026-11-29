from rest_framework.permissions import BasePermission


class IsFarmer(BasePermission):
    message = "Only farmers can do this."

    def has_permission(self, request, view):
        return bool(request.user and getattr(request.user, "is_farmer", False))


class IsDealer(BasePermission):
    message = "Only dealers can do this."

    def has_permission(self, request, view):
        return bool(request.user and getattr(request.user, "is_dealer", False))
