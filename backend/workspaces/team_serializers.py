from rest_framework import serializers

from .models import WorkspaceMember, Invitation


class MemberSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source="user.username",
        read_only=True
    )

    email = serializers.EmailField(
        source="user.email",
        read_only=True
    )

    class Meta:
        model = WorkspaceMember

        fields = [
            "id",
            "user",
            "username",
            "email",
            "role",
            "joined_at",
        ]

        read_only_fields = fields


class InvitationSerializer(serializers.ModelSerializer):
    invited_by_name = serializers.CharField(
        source="invited_by.username",
        read_only=True
    )

    workspace_name = serializers.CharField(
        source="workspace.name",
        read_only=True
    )

    class Meta:
        model = Invitation

        fields = [
            "id",
            "workspace",
            "workspace_name",
            "email",
            "role",
            "token",
            "status",
            "invited_by_name",
            "expires_at",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "workspace",
            "token",
            "status",
            "expires_at",
            "created_at",
        ]

    def validate_email(self, value):
        return value.strip().lower()


class RoleUpdateSerializer(serializers.Serializer):
    role = serializers.ChoiceField(
        choices=["admin", "editor", "viewer"]
    )