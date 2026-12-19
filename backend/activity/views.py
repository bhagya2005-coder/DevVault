from django.shortcuts import render

# Create your views here.
from django.shortcuts import get_object_or_404

from rest_framework.generics import ListAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.pagination import PageNumberPagination
from rest_framework.exceptions import ValidationError

from workspaces.models import Workspace

from .models import ActivityLog
from .serializers import ActivityLogSerializer


class ActivityPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 50


class BaseActivityListView(ListAPIView):
    serializer_class = ActivityLogSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = ActivityPagination

    def filter_activity(self, queryset):
        action = self.request.query_params.get(
            "action", ""
        ).strip()

        if action:
            if action not in ActivityLog.Action.values:
                raise ValidationError({
                    "action": "Invalid activity action."
                })

            queryset = queryset.filter(
                action=action,
            )

        return queryset.select_related(
            "workspace",
            "user",
        ).order_by(
            "-created_at",
            "-id",
        )


class WorkspaceActivityListView(BaseActivityListView):

    def get_queryset(self):
        workspace = get_object_or_404(
            Workspace,
            id=self.kwargs["workspace_id"],
            memberships__user=self.request.user,
        )

        queryset = ActivityLog.objects.filter(
            workspace=workspace,
        )

        return self.filter_activity(queryset)


class RecentActivityListView(BaseActivityListView):

    def get_queryset(self):
        queryset = ActivityLog.objects.filter(
            workspace__memberships__user=self.request.user,
        ).distinct()

        return self.filter_activity(queryset)