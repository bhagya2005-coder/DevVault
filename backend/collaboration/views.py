from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from activity.models import ActivityLog

from snippets.models import Snippet
from snippets.views import get_workspace
from snippets.permissions import require_snippet_permission

from .models import Comment
from .serializers import CommentSerializer


def get_comment_context(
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

    membership = require_snippet_permission(
        user,
        workspace,
        "read",
    )

    queryset = Snippet.objects.filter(
        workspace=workspace
    )

    if lock:
        queryset = queryset.select_for_update()

    snippet = get_object_or_404(
        queryset,
        id=snippet_id,
    )

    return workspace, snippet, membership


class CommentListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(
        self,
        request,
        workspace_id,
        snippet_id,
    ):
        workspace, snippet, membership = (
            get_comment_context(
                request.user,
                workspace_id,
                snippet_id,
            )
        )

        comments = Comment.objects.filter(
            snippet=snippet
        ).select_related("author").order_by(
            "created_at",
            "id",
        )

        serializer = CommentSerializer(
            comments,
            many=True,
        )

        return Response(serializer.data)

    @transaction.atomic
    def post(
        self,
        request,
        workspace_id,
        snippet_id,
    ):
        workspace, snippet, membership = (
            get_comment_context(
                request.user,
                workspace_id,
                snippet_id,
                lock=True,
            )
        )

        serializer = CommentSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        comment = serializer.save(
            snippet=snippet,
            author=request.user,
        )

        ActivityLog.objects.create(
            workspace=workspace,
            user=request.user,
            action=ActivityLog.Action.COMMENT_ADDED,
            entity_type="snippet",
            entity_id=snippet.id,
            details={
                "title": snippet.title,
                "comment_id": comment.id,
            },
        )

        return Response(
            CommentSerializer(comment).data,
            status=status.HTTP_201_CREATED,
        )


class CommentDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_comment(
        self,
        snippet,
        comment_id,
        lock=False,
    ):
        queryset = Comment.objects.filter(
            snippet=snippet
        )

        if lock:
            queryset = queryset.select_for_update()

        return get_object_or_404(
            queryset,
            id=comment_id,
        )

    @transaction.atomic
    def patch(
        self,
        request,
        workspace_id,
        snippet_id,
        comment_id,
    ):
        workspace, snippet, membership = (
            get_comment_context(
                request.user,
                workspace_id,
                snippet_id,
                lock=True,
            )
        )

        comment = self.get_comment(
            snippet,
            comment_id,
            lock=True,
        )

        if comment.author_id != request.user.id:
            raise PermissionDenied(
                "You can only edit your own comments."
            )

        serializer = CommentSerializer(
            comment,
            data=request.data,
            partial=True,
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(serializer.data)

    @transaction.atomic
    def delete(
        self,
        request,
        workspace_id,
        snippet_id,
        comment_id,
    ):
        workspace, snippet, membership = (
            get_comment_context(
                request.user,
                workspace_id,
                snippet_id,
                lock=True,
            )
        )

        comment = self.get_comment(
            snippet,
            comment_id,
            lock=True,
        )

        is_author = (
            comment.author_id == request.user.id
        )

        can_moderate = membership.role in [
            "owner",
            "admin",
        ]

        if not is_author and not can_moderate:
            raise PermissionDenied(
                "You do not have permission "
                "to delete this comment."
            )

        comment.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )