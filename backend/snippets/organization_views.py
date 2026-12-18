from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from activity.models import ActivityLog

from .models import Collection, Tag
from .organization_serializers import (
    CollectionSerializer,
    TagSerializer,
)
from .permissions import require_snippet_permission
from .views import get_workspace


class OrganizationListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    model = None
    serializer_class = None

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

        queryset = self.model.objects.filter(
            workspace=workspace
        ).order_by("name", "id")

        if self.model is Collection:
            queryset = queryset.select_related(
                "created_by"
            )

        serializer = self.serializer_class(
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

        serializer = self.serializer_class(
            data=request.data,
            context={"workspace": workspace},
        )

        serializer.is_valid(raise_exception=True)

        if self.model is Collection:
            instance = serializer.save(
                workspace=workspace,
                created_by=request.user,
            )

            ActivityLog.objects.create(
                workspace=workspace,
                user=request.user,
                action=ActivityLog.Action.COLLECTION_CREATED,
                entity_type="collection",
                entity_id=instance.id,
                details={"name": instance.name},
            )

        else:
            serializer.save(workspace=workspace)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )


class OrganizationDetailView(APIView):
    permission_classes = [IsAuthenticated]

    model = None
    serializer_class = None

    def get_instance(
        self,
        workspace,
        object_id,
        lock=False,
    ):
        queryset = self.model.objects.filter(
            workspace=workspace
        )

        if lock:
            queryset = queryset.select_for_update()

        return get_object_or_404(
            queryset,
            pk=object_id,
        )

    def get(
        self,
        request,
        workspace_id,
        object_id,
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

        instance = self.get_instance(
            workspace,
            object_id,
        )

        serializer = self.serializer_class(
            instance,
            context={"workspace": workspace},
        )

        return Response(serializer.data)

    @transaction.atomic
    def patch(
        self,
        request,
        workspace_id,
        object_id,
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

        instance = self.get_instance(
            workspace,
            object_id,
            lock=True,
        )

        serializer = self.serializer_class(
            instance,
            data=request.data,
            partial=True,
            context={"workspace": workspace},
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(serializer.data)

    @transaction.atomic
    def delete(
        self,
        request,
        workspace_id,
        object_id,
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

        instance = self.get_instance(
            workspace,
            object_id,
            lock=True,
        )

        instance.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )


class CollectionListCreateView(
    OrganizationListCreateView
):
    model = Collection
    serializer_class = CollectionSerializer


class CollectionDetailView(
    OrganizationDetailView
):
    model = Collection
    serializer_class = CollectionSerializer


class TagListCreateView(
    OrganizationListCreateView
):
    model = Tag
    serializer_class = TagSerializer


class TagDetailView(
    OrganizationDetailView
):
    model = Tag
    serializer_class = TagSerializer