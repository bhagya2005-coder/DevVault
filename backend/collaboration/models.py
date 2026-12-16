from django.db import models
from django.conf import settings
from snippets.models import Snippet


class Comment(models.Model):
    snippet = models.ForeignKey(
        Snippet,
        on_delete=models.CASCADE,
        related_name="comments"
    )

    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="comments"
    )

    content = models.TextField(max_length=2000)

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        ordering = ["created_at", "id"]

    def __str__(self):
        return f"Comment on {self.snippet.title}"


class Bookmark(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="bookmarks"
    )

    snippet = models.ForeignKey(
        Snippet,
        on_delete=models.CASCADE,
        related_name="bookmarks"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        ordering = ["-created_at", "-id"]

        constraints = [
            models.UniqueConstraint(
                fields=["user", "snippet"],
                name="unique_user_snippet_bookmark"
            )
        ]

    def __str__(self):
        return f"{self.user.username} - {self.snippet.title}"