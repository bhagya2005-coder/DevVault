from django.urls import path

from .views import (
    SnippetListCreateView,
    SnippetDetailView,
)


urlpatterns = [
    path(
        "workspaces/<int:workspace_id>/snippets/",
        SnippetListCreateView.as_view(),
        name="snippet-list-create"
    ),

    path(
        "workspaces/<int:workspace_id>/snippets/<int:snippet_id>/",
        SnippetDetailView.as_view(),
        name="snippet-detail"
    ),
]