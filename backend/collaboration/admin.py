from django.contrib import admin
from .models import Comment, Bookmark


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "snippet",
        "author",
        "created_at",
        "updated_at",
    )

    search_fields = (
        "content",
        "snippet__title",
        "author__username",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )


@admin.register(Bookmark)
class BookmarkAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "snippet",
        "created_at",
    )

    search_fields = (
        "user__username",
        "snippet__title",
    )

    readonly_fields = ("created_at",)