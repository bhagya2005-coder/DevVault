from django.db import transaction

from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from activity.models import ActivityLog
from snippets.models import Snippet, Collection
from collaboration.models import Bookmark

from .models import Workspace, WorkspaceMember
from .serializers import WorkspaceSerializer
from .permissions import WorkspacePermission


class WorkspaceViewSet(viewsets.ModelViewSet):

    serializer_class = WorkspaceSerializer

    permission_classes = [
        IsAuthenticated,
        WorkspacePermission,
    ]

    def get_queryset(self):
        return Workspace.objects.filter(
            memberships__user=self.request.user
        ).select_related("owner").order_by(
            "-updated_at",
            "-id"
        )

    @transaction.atomic
    def perform_create(self, serializer):
        workspace = serializer.save(
            owner=self.request.user
        )

        WorkspaceMember.objects.create(
            workspace=workspace,
            user=self.request.user,
            role=WorkspaceMember.Role.OWNER
        )

        ActivityLog.objects.create(
            workspace=workspace,
            user=self.request.user,
            action="workspace_created",
            entity_type="workspace",
            entity_id=workspace.id,
            details={
                "name": workspace.name
            }
        )

    @transaction.atomic
    def perform_update(self, serializer):
        workspace = serializer.save()

        ActivityLog.objects.create(
            workspace=workspace,
            user=self.request.user,
            action="workspace_updated",
            entity_type="workspace",
            entity_id=workspace.id,
            details={
                "name": workspace.name
            }
        )

    @action(detail=False, methods=["get"])
    def stats(self, request):
        workspaces = self.get_queryset()

        workspace_ids = workspaces.values_list(
            "id",
            flat=True
        )

        return Response({
            "workspaces": workspaces.count(),

            "snippets": Snippet.objects.filter(
                workspace_id__in=workspace_ids
            ).count(),

            "collections": Collection.objects.filter(
                workspace_id__in=workspace_ids
            ).count(),

            "bookmarks": Bookmark.objects.filter(
                user=request.user,
                snippet__workspace_id__in=workspace_ids
            ).count(),
        })