from pathlib import Path

from django.conf import settings
from django.contrib import admin
from django.http import HttpResponse
from django.conf.urls.static import static
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView


def openapi_contract_view(request):
    contract_path = Path(settings.BASE_DIR).parent / "docs" / "api" / "openapi.yaml"
    if contract_path.exists():
        return HttpResponse(contract_path.read_text(encoding="utf-8"), content_type="application/yaml; charset=utf-8")
    return SpectacularAPIView.as_view()(request)


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", include("api.urls")),
    # Documentation OpenAPI / Swagger UI (servie depuis docs/api/openapi.yaml)
    path("api/schema/", openapi_contract_view, name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
