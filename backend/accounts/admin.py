from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):

    fieldsets = UserAdmin.fieldsets + (
        (
            "Developer Profile",
            {
                "fields": (
                    "bio",
                    "github_url",
                    "updated_at",
                )
            },
        ),
    )

    add_fieldsets = UserAdmin.add_fieldsets + (
        (
            "Contact Information",
            {
                "fields": ("email",)
            },
        ),
    )

    readonly_fields = ("updated_at",)

    list_display = (
        "id",
        "username",
        "email",
        "is_active",
        "is_staff",
    )

    search_fields = (
        "username",
        "email",
    )

