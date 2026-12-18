from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from workspaces.models import Workspace
from activity.models import ActivityLog

from .models import Snippet, SnippetVersion
from .serializers import SnippetSerializer
from .permissions import require_snippet_permission


def get_workspace(user, workspace_id, lock=False):

    queryset = Workspace.objects.all()

    if lock:
        queryset = queryset.select_for_update()

    return get_object_or_404(
        queryset,
        id=workspace_id,
        memberships__user=user
    )


def create_activity(workspace, user, action, snippet):

    ActivityLog.objects.create(
        workspace=workspace,
        user=user,
        action=action,
        entity_type="snippet",
        entity_id=snippet.id,
        details={
            "title": snippet.title,
            "language": snippet.language,
        }
    )


class SnippetListCreateView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, workspace_id):

        workspace = get_workspace(
            request.user,
            workspace_id
        )

        require_snippet_permission(
            request.user,
            workspace,
            "read"
        )

        snippets = Snippet.objects.filter(
            workspace=workspace
        ).select_related(
            "author"
        ).order_by(
            "-updated_at",
            "-id"
        )

        serializer = SnippetSerializer(
            snippets,
            many=True
        )

        return Response(serializer.data)

    @transaction.atomic
    def post(self, request, workspace_id):

        workspace = get_workspace(
            request.user,
            workspace_id,
            lock=True
        )

        require_snippet_permission(
            request.user,
            workspace,
            "create"
        )

        serializer = SnippetSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        data = dict(serializer.validated_data)

        change_message = data.pop(
            "change_message",
            ""
        )

        snippet = Snippet.objects.create(
            workspace=workspace,
            author=request.user,
            **data
        )

        SnippetVersion.objects.create(
            snippet=snippet,
            version_number=1,
            code=snippet.code,
            language=snippet.language,
            changed_by=request.user,
            change_message=(
                change_message or "Initial version"
            )
        )

        create_activity(
            workspace,
            request.user,
            "snippet_created",
            snippet
        )

        return Response(
            SnippetSerializer(snippet).data,
            status=status.HTTP_201_CREATED
        )


class SnippetDetailView(APIView):

    permission_classes = [IsAuthenticated]

    def get_snippet(self, workspace, snippet_id, lock=False):

        queryset = Snippet.objects.filter(
            workspace=workspace
        )

        if lock:
            queryset = queryset.select_for_update()

        return get_object_or_404(
            queryset,
            id=snippet_id
        )

    def get(self, request, workspace_id, snippet_id):

        workspace = get_workspace(
            request.user,
            workspace_id
        )

        require_snippet_permission(
            request.user,
            workspace,
            "read"
        )

        snippet = self.get_snippet(
            workspace,
            snippet_id
        )

        return Response(
            SnippetSerializer(snippet).data
        )

    @transaction.atomic
    def patch(self, request, workspace_id, snippet_id):

        workspace = get_workspace(
            request.user,
            workspace_id,
            lock=True
        )

        require_snippet_permission(
            request.user,
            workspace,
            "update"
        )

        snippet = self.get_snippet(
            workspace,
            snippet_id,
            lock=True
        )

        serializer = SnippetSerializer(
            snippet,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)

        data = dict(serializer.validated_data)

        change_message = data.pop(
            "change_message",
            ""
        )

        old_code = snippet.code
        old_language = snippet.language

        for field, value in data.items():
            setattr(snippet, field, value)

        snippet.save()

        code_changed = (
            old_code != snippet.code
            or old_language != snippet.language
        )

        if code_changed:

            latest_version = snippet.versions.first()

            next_version = (
                latest_version.version_number + 1
                if latest_version
                else 1
            )

            SnippetVersion.objects.create(
                snippet=snippet,
                version_number=next_version,
                code=snippet.code,
                language=snippet.language,
                changed_by=request.user,
                change_message=(
                    change_message or "Updated snippet"
                )
            )

        create_activity(
            workspace,
            request.user,
            "snippet_updated",
            snippet
        )

        return Response(
            SnippetSerializer(snippet).data
        )

    @transaction.atomic
    def delete(self, request, workspace_id, snippet_id):

        workspace = get_workspace(
            request.user,
            workspace_id,
            lock=True
        )

        require_snippet_permission(
            request.user,
            workspace,
            "delete"
        )

        snippet = self.get_snippet(
            workspace,
            snippet_id,
            lock=True
        )

        create_activity(
            workspace,
            request.user,
            "snippet_deleted",
            snippet
        )

        snippet.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )