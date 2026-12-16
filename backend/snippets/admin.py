from django.contrib import admin
from .models import Collection, Tag, Snippet, SnippetVersion


@admin.register(Collection)
class CollectionAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "name",
        "workspace",
        "created_by",
        "created_at",
    )

    search_fields = (
        "name",
        "workspace__name",
    )


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "name",
        "workspace",
        "created_at",
    )

    search_fields = (
        "name",
        "workspace__name",
    )


@admin.register(Snippet)
class SnippetAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "title",
        "workspace",
        "language",
        "author",
        "is_public",
        "created_at",
    )

    list_filter = (
        "language",
        "is_public",
    )

    search_fields = (
        "title",
        "description",
        "code",
    )

    filter_horizontal = ("tags",)

    readonly_fields = (
        "is_public",
        "share_token",
        "created_at",
        "updated_at",
    )


@admin.register(SnippetVersion)
class SnippetVersionAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "snippet",
        "version_number",
        "changed_by",
        "created_at",
    )

    search_fields = (
        "snippet__title",
        "change_message",
    )

    list_filter = ("language",)

    readonly_fields = (
        "snippet",
        "version_number",
        "code",
        "language",
        "change_message",
        "changed_by",
        "created_at",
    )

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False