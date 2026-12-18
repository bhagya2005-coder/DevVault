from rest_framework.exceptions import PermissionDenied

from workspaces.models import WorkspaceMember


def require_snippet_permission(user, workspace, action):

    membership = WorkspaceMember.objects.filter(
        user=user,
        workspace=workspace
    ).first()

    if not membership:
        raise PermissionDenied(
            "You are not a member of this workspace."
        )

    allowed_roles = {
        "read": [
            "owner",
            "admin",
            "editor",
            "viewer",
        ],

        "create": [
            "owner",
            "admin",
            "editor",
        ],

        "update": [
            "owner",
            "admin",
            "editor",
        ],

        "delete": [
            "owner",
            "admin",
        ],
    }

    if membership.role not in allowed_roles.get(action, []):
        raise PermissionDenied(
            "Your role does not allow this operation."
        )

    return membership