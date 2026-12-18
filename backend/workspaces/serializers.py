from rest_framework import serializers

from .models import Workspace, WorkspaceMember


class WorkspaceSerializer(serializers.ModelSerializer):
    owner_name = serializers.CharField(
        source="owner.username",
        read_only=True
    )

    role = serializers.SerializerMethodField()

    member_count = serializers.SerializerMethodField()
    snippet_count = serializers.SerializerMethodField()
    collection_count = serializers.SerializerMethodField()

    class Meta:
        model = Workspace

        fields = [
            "id",
            "name",
            "description",
            "owner",
            "owner_name",
            "role",
            "member_count",
            "snippet_count",
            "collection_count",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "owner",
            "created_at",
            "updated_at",
        ]

    def validate_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Workspace name is required."
            )

        return value

    def get_role(self, obj):
        request = self.context.get("request")

        if not request or not request.user.is_authenticated:
            return None

        return WorkspaceMember.objects.filter(
            workspace=obj,
            user=request.user
        ).values_list("role", flat=True).first()

    def get_member_count(self, obj):
        return obj.memberships.count()

    def get_snippet_count(self, obj):
        return obj.snippets.count()

    def get_collection_count(self, obj):
        return obj.collections.count()