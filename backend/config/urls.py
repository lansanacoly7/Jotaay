from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path

from business import api as business_api
from catalog import admin_api
from catalog.api import catalog

admin.site.site_header = 'JOTAAY · Administration'
admin.site.site_title = 'JOTAAY'
admin.site.index_title = 'Tableau de bord'

# static() ne sert les médias que lorsque DEBUG est actif.
urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/catalog/', catalog),
    path('api/admin/session/', admin_api.session),
    path('api/admin/login/', admin_api.sign_in),
    path('api/admin/logout/', admin_api.sign_out),
    path('api/admin/stats/', business_api.stats),
    path('api/admin/members/', business_api.members),
    path('api/admin/payments/', business_api.payments),
    path('api/admin/profile/', business_api.profile),
    path('api/admin/password/', business_api.password),
    path('api/admin/<slug:resource>/', admin_api.collection),
    path('api/admin/<slug:resource>/<int:pk>/', admin_api.item),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
