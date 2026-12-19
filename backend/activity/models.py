from django.db import models
from django.conf import settings

from workspaces.models import Workspace


class ActivityLog(models.Model):

    class Action(models.TextChoices):
        WORKSPACE_CREATED = (
            "workspace_created",
            "Workspace Created",
        )

        WORKSPACE_UPDATED = (
            "workspace_updated",
            "Workspace Updated",
        )

        MEMBER_INVITED = (
            "member_invited",
            "Member Invited",
        )

        MEMBER_JOINED = (
            "member_joined",
            "Member Joined",
        )

        MEMBER_REMOVED = (
            "member_removed",
            "Member Removed",
        )

        ROLE_CHANGED = (
            "role_changed",
            "Role Changed",
        )

        SNIPPET_CREATED = (
            "snippet_created",
            "Snippet Created",
        )

        SNIPPET_UPDATED = (
            "snippet_updated",
            "Snippet Updated",
        )

        SNIPPET_DELETED = (
            "snippet_deleted",
            "Snippet Deleted",
        )

        VERSION_RESTORED = (
            "version_restored",
            "Version Restored",
        )

        COMMENT_ADDED = (
            "comment_added",
            "Comment Added",
        )

        COLLECTION_CREATED = (
            "collection_created",
            "Collection Created",
        )

        SHARING_ENABLED = (
            "sharing_enabled",
            "Public Sharing Enabled",
        )

        SHARING_DISABLED = (
            "sharing_disabled",
            "Public Sharing Disabled",
        )

    workspace = models.ForeignKey(
        Workspace,
        on_delete=models.CASCADE,
        related_name="activity_logs",
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="activity_logs",
    )

    action = models.CharField(
        max_length=50,
        choices=Action.choices,
    )

    entity_type = models.CharField(
        max_length=50,
    )

    entity_id = models.PositiveBigIntegerField(
        null=True,
        blank=True,
    )

    details = models.JSONField(
        default=dict,
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        ordering = ["-created_at", "-id"]

        indexes = [
            models.Index(
                fields=["workspace", "-created_at"],
                name="activity_workspace_time_idx",
            )
        ]

    def __str__(self):
        return f"{self.action} - {self.workspace.name}"