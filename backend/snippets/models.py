from django.db import models
from django.conf import settings
from workspaces.models import Workspace


class Collection(models.Model):
    workspace = models.ForeignKey(
        Workspace,
        on_delete=models.CASCADE,
        related_name="collections"
    )

    name = models.CharField(max_length=100)

    description = models.TextField(blank=True)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_collections"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["workspace", "name"],
                name="unique_collection_name_per_workspace"
            )
        ]

    def __str__(self):
        return self.name



class Tag(models.Model):
    workspace = models.ForeignKey(
        Workspace,
        on_delete=models.CASCADE,
        related_name="tags"
    )

    name = models.CharField(max_length=50)

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["workspace", "name"],
                name="unique_tag_name_per_workspace"
            )
        ]

    def __str__(self):
        return self.name


class Snippet(models.Model):
    workspace = models.ForeignKey(
        Workspace,
        on_delete=models.CASCADE,
        related_name="snippets"
    )

    collection = models.ForeignKey(
        Collection,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="snippets"
    )

    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="authored_snippets"
    )

    title = models.CharField(max_length=200)

    description = models.TextField(blank=True)

    code = models.TextField()

    language = models.CharField(max_length=50)

    tags = models.ManyToManyField(
        Tag,
        related_name="snippets",
        blank=True
    )

    is_public = models.BooleanField(
        default=False
    )

    share_token = models.UUIDField(
        unique=True,
        null=True,
        blank=True,
        editable=False
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.title

class SnippetVersion(models.Model):
    snippet = models.ForeignKey(
        Snippet,
        on_delete=models.CASCADE,
        related_name="versions"
    )

    version_number = models.PositiveIntegerField()

    code = models.TextField()

    language = models.CharField(max_length=50)

    change_message = models.CharField(
        max_length=255,
        blank=True
    )

    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="snippet_versions"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        ordering = ["-version_number"]

        constraints = [
            models.UniqueConstraint(
                fields=["snippet", "version_number"],
                name="unique_snippet_version"
            ),
            models.CheckConstraint(
                condition=models.Q(version_number__gte=1),
                name="snippet_version_at_least_one"
            )
        ]

    def __str__(self):
        return f"{self.snippet.title} - V{self.version_number}"