from django.db import transaction
from django.db.models import OuterRef, Subquery
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.generics import ListAPIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.pagination import PageNumberPagination

from workspaces.models import WorkspaceMember

from snippets.models import Snippet
from snippets.views import get_workspace
from snippets.permissions import require_snippet_permission

from .models import Bookmark
from .bookmark_serializers import BookmarkSerializer


class BookmarkPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = "page_size"
    max_page_size = 50


def get_bookmark_snippet(
    user,
    workspace_id,
    snippet_id,
    lock=False,
):
    workspace = get_workspace(
        user,
        workspace_id,
        lock=lock,
    )

    require_snippet_permission(
        user,
        workspace,
        "read",
    )

    queryset = Snippet.objects.filter(
        workspace=workspace,
    )

    if lock:
        queryset = queryset.select_for_update()

    return get_object_or_404(
        queryset,
        id=snippet_id,
    )


class BookmarkListView(ListAPIView):
    permission_classes = [IsAuthenticated]

    serializer_class = BookmarkSerializer
    pagination_class = BookmarkPagination

    def get_queryset(self):
        membership_role = WorkspaceMember.objects.filter(
            user=self.request.user,
            workspace_id=OuterRef(
                "snippet__workspace_id"
            ),
        ).values("role")[:1]

        return Bookmark.objects.filter(
            user=self.request.user,
        ).annotate(
            role=Subquery(membership_role),
        ).filter(
            role__isnull=False,
        ).select_related(
            "snippet",
            "snippet__workspace",
            "snippet__author",
            "snippet__collection",
        ).prefetch_related(
            "snippet__tags",
        ).order_by(
            "-created_at",
            "-id",
        )


class SnippetBookmarkView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, workspace_id, snippet_id):
        snippet = get_bookmark_snippet(
            request.user,
            workspace_id,
            snippet_id,
        )

        bookmarked = Bookmark.objects.filter(
            user=request.user,
            snippet=snippet,
        ).exists()

        return Response(
            {
                "bookmarked": bookmarked,
            },
            status=status.HTTP_200_OK,
        )

    @transaction.atomic
    def post(self, request, workspace_id, snippet_id):
        snippet = get_bookmark_snippet(
            request.user,
            workspace_id,
            snippet_id,
            lock=True,
        )

        bookmark, created = Bookmark.objects.get_or_create(
            user=request.user,
            snippet=snippet,
        )

        return Response(
            {
                "bookmarked": True,
                "bookmark_id": bookmark.id,
                "message": (
                    "Snippet bookmarked successfully."
                    if created
                    else "Snippet is already bookmarked."
                ),
            },
            status=(
                status.HTTP_201_CREATED
                if created
                else status.HTTP_200_OK
            ),
        )

    @transaction.atomic
    def delete(self, request, workspace_id, snippet_id):
        Bookmark.objects.filter(
            user=request.user,
            snippet_id=snippet_id,
            snippet__workspace_id=workspace_id,
        ).delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT,
        )