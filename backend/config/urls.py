from django.contrib import admin
from django.urls import path, include

from .views import health_check


admin.site.site_header = "DevVault Administration"
admin.site.site_title = "DevVault Admin"
admin.site.index_title = "DevVault Management Dashboard"


urlpatterns = [
    path("admin/", admin.site.urls),

    path("api/health/", health_check),

    path("api/auth/", include("accounts.urls")),

    path("api/", include("workspaces.urls")),

    path("api/", include("snippets.urls")),
]