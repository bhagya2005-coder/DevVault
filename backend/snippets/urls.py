from django.urls import path, include

from .views import (
    SnippetListCreateView,
    SnippetDetailView,
)

from .organization_views import (
    CollectionListCreateView,
    CollectionDetailView,
    TagListCreateView,
    TagDetailView,
)

from .version_views import (
    SnippetVersionListView,
    SnippetVersionDetailView,
    RestoreSnippetVersionView,
)

from .sharing_views import (
    SnippetSharingView,
    PublicSnippetView,
)


urlpatterns = [
    path(
        "workspaces/<int:workspace_id>/snippets/",
        SnippetListCreateView.as_view(),
        name="snippet-list-create",
    ),

    path(
        "workspaces/<int:workspace_id>/snippets/<int:snippet_id>/",
        SnippetDetailView.as_view(),
        name="snippet-detail",
    ),

    path(
        "workspaces/<int:workspace_id>/collections/",
        CollectionListCreateView.as_view(),
        name="collection-list-create",
    ),

    path(
        "workspaces/<int:workspace_id>/collections/<int:object_id>/",
        CollectionDetailView.as_view(),
        name="collection-detail",
    ),

    path(
        "workspaces/<int:workspace_id>/tags/",
        TagListCreateView.as_view(),
        name="tag-list-create",
    ),

    path(
        "workspaces/<int:workspace_id>/tags/<int:object_id>/",
        TagDetailView.as_view(),
        name="tag-detail",
    ),

    path(
        "workspaces/<int:workspace_id>/snippets/<int:snippet_id>/versions/",
        SnippetVersionListView.as_view(),
        name="snippet-version-list",
    ),

    path(
        "workspaces/<int:workspace_id>/snippets/<int:snippet_id>/versions/<int:version_number>/",
        SnippetVersionDetailView.as_view(),
        name="snippet-version-detail",
    ),

    path(
        "workspaces/<int:workspace_id>/snippets/<int:snippet_id>/versions/<int:version_number>/restore/",
        RestoreSnippetVersionView.as_view(),
        name="snippet-version-restore",
    ),

    path(
        "workspaces/<int:workspace_id>/snippets/<int:snippet_id>/sharing/",
        SnippetSharingView.as_view(),
        name="snippet-sharing",
    ),

    path(
        "public/snippets/<uuid:token>/",
        PublicSnippetView.as_view(),
        name="public-snippet",
    ),

    path(
        "",
        include("collaboration.urls"),
    ),
]