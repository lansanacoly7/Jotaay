"""Uniform JSON error formatting for all DRF exceptions."""

from django.http import Http404
from rest_framework import status
from rest_framework.exceptions import (
    AuthenticationFailed,
    MethodNotAllowed,
    NotAuthenticated,
    NotFound,
    PermissionDenied,
    ValidationError,
)
from rest_framework.views import exception_handler

STATUS_CODE_MAP = {
    status.HTTP_400_BAD_REQUEST: "BAD_REQUEST",
    status.HTTP_401_UNAUTHORIZED: "NOT_AUTHENTICATED",
    status.HTTP_402_PAYMENT_REQUIRED: "INSUFFICIENT_COINS",
    status.HTTP_403_FORBIDDEN: "PERMISSION_DENIED",
    status.HTTP_404_NOT_FOUND: "NOT_FOUND",
    status.HTTP_409_CONFLICT: "CONFLICT",
}


def _extract_detail_code(detail, fallback: str) -> str:
    raw_code = getattr(detail, "code", None)
    return str(raw_code).upper() if raw_code else fallback


def _payload_for_exception(exc, data, status_code: int) -> dict:
    if isinstance(exc, (Http404, NotFound)):
        return {"code": "NOT_FOUND", "message": "Ressource introuvable."}
    if isinstance(exc, NotAuthenticated):
        return {"code": "NOT_AUTHENTICATED", "message": "Authentification requise."}
    if isinstance(exc, AuthenticationFailed):
        msg = str(exc.detail) if getattr(exc, "detail", None) else "Token invalide ou expiré."
        return {"code": "AUTHENTICATION_FAILED", "message": msg}
    if isinstance(exc, PermissionDenied):
        detail = getattr(exc, "detail", None)
        return {
            "code": _extract_detail_code(detail, "PERMISSION_DENIED"),
            "message": str(detail) if detail else "Accès refusé.",
        }
    if isinstance(exc, MethodNotAllowed):
        return {"code": "METHOD_NOT_ALLOWED", "message": "Méthode HTTP non autorisée."}
    if isinstance(exc, ValidationError):
        return {"code": "VALIDATION_ERROR", "message": "Les données envoyées sont invalides.", "details": data}
    return _payload_for_raw_data(data, status_code)


def _payload_for_raw_data(data, status_code: int) -> dict:
    fallback_code = STATUS_CODE_MAP.get(status_code, "API_ERROR")
    if isinstance(data, dict):
        if "detail" in data:
            return {
                "code": _extract_detail_code(data["detail"], fallback_code),
                "message": str(data["detail"]),
            }
        return {"code": "VALIDATION_ERROR", "message": "Les données envoyées sont invalides.", "details": data}
    if isinstance(data, list) and data:
        return {"code": fallback_code, "message": str(data[0])}
    return {"code": fallback_code, "message": "Une erreur est survenue."}


def custom_exception_handler(exc, context):
    """Normalize every API error into {code, message, details?}."""
    response = exception_handler(exc, context)
    if response is None:
        return None

    data = response.data
    if isinstance(data, dict) and "code" in data and "message" in data:
        return response

    response.data = _payload_for_exception(exc, data, response.status_code)
    return response
