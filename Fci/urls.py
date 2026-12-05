"""Root URL configuration for Kisaan ki Mandi."""

from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("Fci_App.urls")),
    # Legacy prefix used by the first version of the mobile app.
    path("fci/", include("Fci_App.urls")),
]


def spa(request, path=""):
    """Serve the exported web app, falling back to index.html for client routes."""
    dist = settings.FRONTEND_DIST
    if path and (dist / path).is_file():
        return serve(request, path, document_root=dist)
    return serve(request, "index.html", document_root=dist)


if settings.SERVE_FRONTEND and (settings.FRONTEND_DIST / "index.html").exists():
    urlpatterns.append(re_path(r"^(?P<path>(?!api/|fci/|admin/).*)$", spa))
