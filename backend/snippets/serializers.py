from rest_framework import serializers

from .models import Snippet


class SnippetSerializer(serializers.ModelSerializer):

    author_name = serializers.CharField(
        source="author.username",
        read_only=True,
        allow_null=True
    )

    version_number = serializers.SerializerMethodField()

    change_message = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True,
        max_length=255
    )

    class Meta:
        model = Snippet

        fields = [
            "id",
            "workspace",
            "title",
            "description",
            "code",
            "language",
            "author",
            "author_name",
            "version_number",
            "change_message",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "workspace",
            "author",
            "created_at",
            "updated_at",
        ]

        extra_kwargs = {
            "code": {
                "trim_whitespace": False
            }
        }

    def get_version_number(self, obj):
        version = obj.versions.first()

        return version.version_number if version else 0

    def validate_title(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Title is required."
            )

        return value

    def validate_code(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Code cannot be empty."
            )

        if len(value) > 100000:
            raise serializers.ValidationError(
                "Code cannot exceed 100,000 characters."
            )

        return value

    def validate_language(self, value):
        value = value.strip().lower()

        if not value:
            raise serializers.ValidationError(
                "Programming language is required."
            )

        return value