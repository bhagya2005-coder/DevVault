from rest_framework import serializers

from .models import ActivityLog


class ActivityLogSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source="user.username",
        read_only=True,
        allow_null=True,
    )

    workspace_name = serializers.CharField(
        source="workspace.name",
        read_only=True,
    )

    action_label = serializers.CharField(
        source="get_action_display",
        read_only=True,
    )

    details = serializers.SerializerMethodField()

    class Meta:
        model = ActivityLog

        fields = [
            "id",
            "workspace",
            "workspace_name",
            "username",
            "action",
            "action_label",
            "entity_type",
            "entity_id",
            "details",
            "created_at",
        ]

        read_only_fields = fields

    def get_details(self, obj):
        allowed_fields = {
            "title",
            "name",
            "username",
            "language",
            "role",
            "old_role",
            "new_role",
            "version_number",
            "restored_from",
            "restored_version",
            "collection_name",
            "tag_name",
        }

        if not isinstance(obj.details, dict):
            return {}

        return {
            key: value
            for key, value in obj.details.items()
            if key in allowed_fields
            and isinstance(value, (str, int, float, bool))
        }