from rest_framework.permissions import BasePermission, SAFE_METHODS

from .models import WorkspaceMember


class WorkspacePermission(BasePermission):

    message = "You do not have permission to perform this action."

    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated
        )

    def has_object_permission(self, request, view, obj):
        membership = WorkspaceMember.objects.filter(
            workspace=obj,
            user=request.user
        ).first()

        if membership is None:
            return False

        if request.method in SAFE_METHODS:
            return True

        if request.method == "DELETE":
            return (
                membership.role == WorkspaceMember.Role.OWNER
                and obj.owner_id == request.user.id
            )

        if request.method in ["PUT", "PATCH"]:
            return membership.role in [
                WorkspaceMember.Role.OWNER,
                WorkspaceMember.Role.ADMIN,]
        return False
