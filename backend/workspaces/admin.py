from django.contrib import admin
from .models import Workspace, WorkspaceMember, Invitation


@admin.register(Workspace)
class WorkspaceAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "name",
        "owner",
        "created_at",
    )

    search_fields = (
        "name",
        "owner__username",
    )


@admin.register(WorkspaceMember)
class WorkspaceMemberAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "workspace",
        "user",
        "role",
        "joined_at",
    )

    list_filter = ("role",)

    search_fields = (
        "workspace__name",
        "user__username",
    )

@admin.register(Invitation)
class InvitationAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "email",
        "workspace",
        "role",
        "status",
        "expires_at",
    )

    list_filter = (
        "role",
        "status",
    )

    search_fields = (
        "email",
        "workspace__name",
    )

    readonly_fields = (
        "token",
        "created_at",
    )

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False