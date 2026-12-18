from rest_framework import serializers

from .models import Snippet, Collection, Tag


class SnippetSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(
        source="author.username",
        read_only=True,
        allow_null=True,
    )

    version_number = serializers.SerializerMethodField()

    change_message = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True,
        max_length=255,
    )

    collection = serializers.PrimaryKeyRelatedField(
        queryset=Collection.objects.all(),
        required=False,
        allow_null=True,
    )

    collection_name = serializers.CharField(
        source="collection.name",
        read_only=True,
        allow_null=True,
    )

    tags = serializers.PrimaryKeyRelatedField(
        queryset=Tag.objects.all(),
        many=True,
        required=False,
    )

    tag_details = serializers.SerializerMethodField()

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
            "collection",
            "collection_name",
            "tags",
            "tag_details",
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
                "trim_whitespace": False,
            }
        }

    def get_fields(self):
        fields = super().get_fields()

        workspace = self.context.get("workspace")

        if workspace is None and isinstance(
            self.instance,
            Snippet,
        ):
            workspace = self.instance.workspace

        if workspace is not None:
            fields["collection"].queryset = (
                Collection.objects.filter(
                    workspace=workspace
                )
            )

            fields["tags"].child_relation.queryset = (
                Tag.objects.filter(
                    workspace=workspace
                )
            )
        else:
            fields["collection"].queryset = (
                Collection.objects.none()
            )

            fields["tags"].child_relation.queryset = (
                Tag.objects.none()
            )

        return fields

    def get_version_number(self, obj):
        latest = obj.versions.first()

        return latest.version_number if latest else 0

    def get_tag_details(self, obj):
        return [
            {
                "id": tag.id,
                "name": tag.name,
            }
            for tag in obj.tags.all()
        ]

    def validate_title(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Title cannot be empty."
            )

        return value

    def validate_code(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Code cannot be empty."
            )

        if len(value) > 100000:
            raise serializers.ValidationError(
                "Code cannot exceed 100000 characters."
            )

        return value

    def validate_language(self, value):
        value = value.strip().lower()

        if not value:
            raise serializers.ValidationError(
                "Programming language is required."
            )

        return value