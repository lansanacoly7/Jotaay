"""Custom DRF permissions for Jotaay API."""

from rest_framework import permissions


class IsStaffAdmin(permissions.BasePermission):
    """Allow access only to authenticated staff/admin users."""

    message = "Accès réservé aux administrateurs."
    code = "ADMIN_REQUIRED"

    def has_permission(self, request, view) -> bool:
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)
