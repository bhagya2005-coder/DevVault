from django.urls import path

from .views import (
    CommentListCreateView,
    CommentDetailView,
)


urlpatterns = [
    path(
        "workspaces/<int:workspace_id>/snippets/<int:snippet_id>/comments/",
        CommentListCreateView.as_view(),
        name="comment-list-create",
    ),

    path(
        "workspaces/<int:workspace_id>/snippets/<int:snippet_id>/comments/<int:comment_id>/",
        CommentDetailView.as_view(),
        name="comment-detail",
    ),
]