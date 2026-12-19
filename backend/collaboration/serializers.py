from rest_framework import serializers

from .models import Comment


class CommentSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(
        source="author.username",
        read_only=True,
        allow_null=True,
    )

    class Meta:
        model = Comment

        fields = [
            "id",
            "snippet",
            "author",
            "author_name",
            "content",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "snippet",
            "author",
            "author_name",
            "created_at",
            "updated_at",
        ]

    def validate_content(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Comment cannot be empty."
            )

        if len(value) > 2000:
            raise serializers.ValidationError(
                "Comment cannot exceed 2000 characters."
            )

        return value