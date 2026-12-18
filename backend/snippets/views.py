from django.db import transaction
from django.db.models import Q
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from workspaces.models import Workspace
from activity.models import ActivityLog

from .models import Snippet, SnippetVersion
from .serializers import SnippetSerializer
from .permissions import require_snippet_permission


def get_workspace(user, workspace_id, lock=False):
    queryset = Workspace.objects.all()

    if lock:
        queryset = queryset.select_for_update(
            of=("self",)
        )

    return get_object_or_404(
        queryset,
        id=workspace_id,
        memberships__user=user,
    )


def create_activity(
    workspace,
    user,
    action,
    snippet,
):
    ActivityLog.objects.create(
        workspace=workspace,
        user=user,
        action=action,
        entity_type="snippet",
        entity_id=snippet.id,
        details={
            "title": snippet.title,
            "language": snippet.language,
        },
    )


def parse_filter_id(value, field):
    try:
        result = int(value)

        if result <= 0:
            raise ValueError

        return result

    except (TypeError, ValueError):
        raise ValidationError({
            field: "Enter a valid positive integer."
        })


class SnippetListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, workspace_id):
        workspace = get_workspace(
            request.user,
            workspace_id,
        )

        require_snippet_permission(
            request.user,
            workspace,
            "read",
        )

        queryset = Snippet.objects.filter(
            workspace=workspace
        ).select_related(
            "author",
            "collection",
        ).prefetch_related(
            "tags"
        )

        search = request.query_params.get(
            "search", ""
        ).strip()

        language = request.query_params.get(
            "language", ""
        ).strip()

        collection = request.query_params.get(
            "collection", ""
        ).strip()

        tag = request.query_params.get(
            "tag", ""
        ).strip()

        if search:
            queryset = queryset.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
                | Q(code__icontains=search)
                | Q(tags__name__icontains=search)
                | Q(collection__name__icontains=search)
            )

        if language:
            queryset = queryset.filter(
                language__iexact=language
            )

        if collection == "unassigned":
            queryset = queryset.filter(
                collection__isnull=True
            )

        elif collection:
            collection_id = parse_filter_id(
                collection,
                "collection",
            )

            queryset = queryset.filter(
                collection_id=collection_id
            )

        if tag:
            tag_id = parse_filter_id(tag, "tag")

            queryset = queryset.filter(
                tags__id=tag_id
            )

        queryset = queryset.distinct().order_by(
            "-updated_at",
            "-id",
        )

        serializer = SnippetSerializer(
            queryset,
            many=True,
            context={"workspace": workspace},
        )

        return Response(serializer.data)

    @transaction.atomic
    def post(self, request, workspace_id):
        workspace = get_workspace(
            request.user,
            workspace_id,
            lock=True,
        )

        require_snippet_permission(
            request.user,
            workspace,
            "create",
        )

        serializer = SnippetSerializer(
            data=request.data,
            context={"workspace": workspace},
        )

        serializer.is_valid(raise_exception=True)

        data = dict(serializer.validated_data)

        change_message = data.pop(
            "change_message", ""
        )

        tags = data.pop("tags", [])

        snippet = Snippet.objects.create(
            workspace=workspace,
            author=request.user,
            **data,
        )

        snippet.tags.set(tags)

        SnippetVersion.objects.create(
            snippet=snippet,
            version_number=1,
            code=snippet.code,
            language=snippet.language,
            changed_by=request.user,
            change_message=(
                change_message or "Initial version"
            ),
        )

        create_activity(
            workspace,
            request.user,
            ActivityLog.Action.SNIPPET_CREATED,
            snippet,
        )

        return Response(
            SnippetSerializer(
                snippet,
                context={"workspace": workspace},
            ).data,
            status=status.HTTP_201_CREATED,
        )


class SnippetDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_snippet(
        self,
        workspace,
        snippet_id,
        lock=False,
    ):
        queryset = Snippet.objects.filter(
            workspace=workspace
        )

        if lock:
            queryset = queryset.select_for_update()
        else:
            queryset = queryset.select_related(
                "author",
                "collection",
            ).prefetch_related("tags")

        return get_object_or_404(
            queryset,
            id=snippet_id,
        )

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

        snippet = self.get_snippet(
            workspace,
            snippet_id,
        )

        serializer = SnippetSerializer(
            snippet,
            context={"workspace": workspace},
        )

        return Response(serializer.data)

    @transaction.atomic
    def patch(
        self,
        request,
        workspace_id,
        snippet_id,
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

        snippet = self.get_snippet(
            workspace,
            snippet_id,
            lock=True,
        )

        serializer = SnippetSerializer(
            snippet,
            data=request.data,
            partial=True,
            context={"workspace": workspace},
        )

        serializer.is_valid(raise_exception=True)

        data = dict(serializer.validated_data)

        change_message = data.pop(
            "change_message", ""
        )

        tags = data.pop("tags", None)

        old_code = snippet.code
        old_language = snippet.language

        for field, value in data.items():
            setattr(snippet, field, value)

        snippet.save()

        if tags is not None:
            snippet.tags.set(tags)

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
                ),
            )

        create_activity(
            workspace,
            request.user,
            ActivityLog.Action.SNIPPET_UPDATED,
            snippet,
        )

        return Response(
            SnippetSerializer(
                snippet,
                context={"workspace": workspace},
            ).data
        )

    @transaction.atomic
    def delete(
        self,
        request,
        workspace_id,
        snippet_id,
    ):
        workspace = get_workspace(
            request.user,
            workspace_id,
            lock=True,
        )

        require_snippet_permission(
            request.user,
            workspace,
            "delete",
        )

        snippet = self.get_snippet(
            workspace,
            snippet_id,
            lock=True,
        )

        create_activity(
            workspace,
            request.user,
            ActivityLog.Action.SNIPPET_DELETED,
            snippet,
        )

        snippet.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )