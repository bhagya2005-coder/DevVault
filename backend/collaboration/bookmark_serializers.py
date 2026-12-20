from rest_framework import serializers

from snippets.serializers import SnippetSerializer

from .models import Bookmark


class BookmarkSerializer(serializers.ModelSerializer):
    snippet = SnippetSerializer(
        read_only=True,
    )

    workspace_name = serializers.CharField(
        source="snippet.workspace.name",
        read_only=True,
    )

    role = serializers.CharField(
        read_only=True,
    )

    class Meta:
        model = Bookmark

        fields = [
            "id",
            "snippet",
            "workspace_name",
            "role",
            "created_at",
        ]

        read_only_fields = fields