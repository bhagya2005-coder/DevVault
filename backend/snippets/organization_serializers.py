from rest_framework import serializers

from .models import Collection, Tag


class CollectionSerializer(serializers.ModelSerializer):
    created_by_name = serializers.CharField(
        source="created_by.username",
        read_only=True,
        allow_null=True,
    )

    snippet_count = serializers.IntegerField(
        source="snippets.count",
        read_only=True,
    )

    class Meta:
        model = Collection

        fields = [
            "id",
            "workspace",
            "name",
            "description",
            "created_by",
            "created_by_name",
            "snippet_count",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "workspace",
            "created_by",
            "created_at",
            "updated_at",
        ]

    def validate_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Collection name cannot be empty."
            )

        workspace = self.context["workspace"]

        queryset = Collection.objects.filter(
            workspace=workspace,
            name__iexact=value,
        )

        if self.instance:
            queryset = queryset.exclude(
                pk=self.instance.pk
            )

        if queryset.exists():
            raise serializers.ValidationError(
                "A collection with this name already exists."
            )

        return value


class TagSerializer(serializers.ModelSerializer):
    snippet_count = serializers.IntegerField(
        source="snippets.count",
        read_only=True,
    )

    class Meta:
        model = Tag

        fields = [
            "id",
            "workspace",
            "name",
            "snippet_count",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "workspace",
            "created_at",
        ]

    def validate_name(self, value):
        value = value.strip().lower()

        if not value:
            raise serializers.ValidationError(
                "Tag name cannot be empty."
            )

        workspace = self.context["workspace"]

        queryset = Tag.objects.filter(
            workspace=workspace,
            name__iexact=value,
        )

        if self.instance:
            queryset = queryset.exclude(
                pk=self.instance.pk
            )

        if queryset.exists():
            raise serializers.ValidationError(
                "A tag with this name already exists."
            )

        return value