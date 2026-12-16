from django.contrib import admin
from .models import ActivityLog


@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "workspace",
        "user",
        "action",
        "entity_type",
        "created_at",
    )

    list_filter = (
        "action",
        "entity_type",
    )

    search_fields = (
        "workspace__name",
        "user__username",
        "action",
    )

    readonly_fields = (
        "workspace",
        "user",
        "action",
        "entity_type",
        "entity_id",
        "details",
        "created_at",
    )

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False