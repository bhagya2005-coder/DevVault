from uuid import uuid4

from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.exceptions import PermissionDenied

from workspaces.models import Workspace
from activity.models import ActivityLog

from .models import Snippet
from .permissions import require_snippet_permission


def get_sharing_context(
    user,
    workspace_id,
    snippet_id,
    lock=False,
):
    workspaces = Workspace.objects.all()

    if lock:
        workspaces = workspaces.select_for_update()

    workspace = get_object_or_404(
        workspaces,
        id=workspace_id,
    )

    membership = require_snippet_permission(
        user,
        workspace,
        "read",
    )

    if membership.role not in ["owner", "admin"]:
        raise PermissionDenied(
            "Only workspace owners and admins can manage public sharing."
        )

    queryset = Snippet.objects.filter(
        workspace=workspace,
    )

    if lock:
        queryset = queryset.select_for_update()

    snippet = get_object_or_404(
        queryset,
        id=snippet_id,
    )

    return snippet


def sharing_response(snippet):
    return {
        "is_public": snippet.is_public,
        "share_token": (
            str(snippet.share_token)
            if snippet.is_public and snippet.share_token
            else None
        ),
    }


def log_sharing_activity(snippet, user, action):
    ActivityLog.objects.create(
        workspace=snippet.workspace,
        user=user,
        action=action,
        entity_type="snippet",
        entity_id=snippet.id,
        details={
            "title": snippet.title,
            "language": snippet.language,
        },
    )


class SnippetSharingView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, workspace_id, snippet_id):
        snippet = get_sharing_context(
            request.user,
            workspace_id,
            snippet_id,
        )

        return Response(
            sharing_response(snippet),
            status=status.HTTP_200_OK,
        )

    @transaction.atomic
    def post(self, request, workspace_id, snippet_id):
        snippet = get_sharing_context(
            request.user,
            workspace_id,
            snippet_id,
            lock=True,
        )

        if not snippet.is_public or not snippet.share_token:
            snippet.is_public = True
            snippet.share_token = uuid4()

            snippet.save(
                update_fields=[
                    "is_public",
                    "share_token",
                ]
            )

            log_sharing_activity(
                snippet,
                request.user,
                ActivityLog.Action.SHARING_ENABLED,
            )

        return Response(
            sharing_response(snippet),
            status=status.HTTP_200_OK,
        )

    @transaction.atomic
    def delete(self, request, workspace_id, snippet_id):
        snippet = get_sharing_context(
            request.user,
            workspace_id,
            snippet_id,
            lock=True,
        )

        if snippet.is_public or snippet.share_token:
            snippet.is_public = False
            snippet.share_token = None

            snippet.save(
                update_fields=[
                    "is_public",
                    "share_token",
                ]
            )

            log_sharing_activity(
                snippet,
                request.user,
                ActivityLog.Action.SHARING_DISABLED,
            )

        return Response(
            sharing_response(snippet),
            status=status.HTTP_200_OK,
        )


class PublicSnippetView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request, token):
        snippet = get_object_or_404(
            Snippet,
            share_token=token,
            is_public=True,
        )

        response = Response(
            {
                "title": snippet.title,
                "description": snippet.description,
                "code": snippet.code,
                "language": snippet.language,
                "created_at": snippet.created_at,
                "updated_at": snippet.updated_at,
            },
            status=status.HTTP_200_OK,
        )

        response["Cache-Control"] = "no-store"

        return response