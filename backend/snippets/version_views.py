from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from activity.models import ActivityLog

from .models import Snippet, SnippetVersion
from .permissions import require_snippet_permission
from .serializers import SnippetSerializer

from .version_serializers import (
    SnippetVersionSerializer,
    RestoreVersionSerializer,
)

from .views import get_workspace


def get_version_snippet(
    workspace,
    snippet_id,
    lock=False,
):
    queryset = Snippet.objects.filter(
        workspace=workspace
    )

    if lock:
        queryset = queryset.select_for_update()

    return get_object_or_404(
        queryset,
        id=snippet_id,
    )


class SnippetVersionListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(
        self,
        request,
        workspace_id,
        snippet_id,
    ):
        workspace = get_workspace(
            request.user,
            workspace_id,
        )

        require_snippet_permission(
            request.user,
            workspace,
            "read",
        )

        snippet = get_version_snippet(
            workspace,
            snippet_id,
        )

        versions = snippet.versions.select_related(
            "changed_by"
        ).order_by("-version_number")

        serializer = SnippetVersionSerializer(
            versions,
            many=True,
        )

        return Response(serializer.data)


class SnippetVersionDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(
        self,
        request,
        workspace_id,
        snippet_id,
        version_number,
    ):
        workspace = get_workspace(
            request.user,
            workspace_id,
        )

        require_snippet_permission(
            request.user,
            workspace,
            "read",
        )

        snippet = get_version_snippet(
            workspace,
            snippet_id,
        )

        version = get_object_or_404(
            SnippetVersion.objects.select_related(
                "changed_by"
            ),
            snippet=snippet,
            version_number=version_number,
        )

        serializer = SnippetVersionSerializer(version)

        return Response(serializer.data)


class RestoreSnippetVersionView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(
        self,
        request,
        workspace_id,
        snippet_id,
        version_number,
    ):
        workspace = get_workspace(
            request.user,
            workspace_id,
            lock=True,
        )

        require_snippet_permission(
            request.user,
            workspace,
            "update",
        )

        snippet = get_version_snippet(
            workspace,
            snippet_id,
            lock=True,
        )

        target_version = get_object_or_404(
            SnippetVersion,
            snippet=snippet,
            version_number=version_number,
        )

        serializer = RestoreVersionSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        latest_version = snippet.versions.first()

        if (
            snippet.code == target_version.code
            and snippet.language == target_version.language
        ):
            return Response(
                {
                    "detail": (
                        "This version already matches "
                        "the current snippet."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        next_version_number = (
            latest_version.version_number + 1
            if latest_version
            else 1
        )

        snippet.code = target_version.code
        snippet.language = target_version.language

        snippet.save(
            update_fields=[
                "code",
                "language",
                "updated_at",
            ]
        )

        change_message = (
            serializer.validated_data.get(
                "change_message", ""
            ).strip()
            or f"Restored from version {version_number}"
        )

        restored_version = SnippetVersion.objects.create(
            snippet=snippet,
            version_number=next_version_number,
            code=snippet.code,
            language=snippet.language,
            changed_by=request.user,
            change_message=change_message,
        )

        ActivityLog.objects.create(
            workspace=workspace,
            user=request.user,
            action=ActivityLog.Action.VERSION_RESTORED,
            entity_type="snippet",
            entity_id=snippet.id,
            details={
                "title": snippet.title,
                "restored_from": version_number,
                "new_version": next_version_number,
            },
        )

        return Response(
            {
                "message": (
                    f"Version {version_number} restored "
                    f"successfully as version "
                    f"{next_version_number}."
                ),
                "snippet": SnippetSerializer(
                    snippet,
                    context={"workspace": workspace},
                ).data,
                "version": SnippetVersionSerializer(
                    restored_version
                ).data,
            },
            status=status.HTTP_200_OK,
        )