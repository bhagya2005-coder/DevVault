from rest_framework import serializers

from .models import SnippetVersion


class SnippetVersionSerializer(serializers.ModelSerializer):
    changed_by_name = serializers.CharField(
        source="changed_by.username",
        read_only=True,
        allow_null=True,
    )

    class Meta:
        model = SnippetVersion

        fields = [
            "id",
            "snippet",
            "version_number",
            "code",
            "language",
            "change_message",
            "changed_by",
            "changed_by_name",
            "created_at",
        ]

        read_only_fields = fields


class RestoreVersionSerializer(serializers.Serializer):
    change_message = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=255,
        default="",
    )