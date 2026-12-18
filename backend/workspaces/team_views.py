from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework import status

from activity.models import ActivityLog

from .models import Workspace, WorkspaceMember, Invitation

from .team_serializers import (
    MemberSerializer,
    InvitationSerializer,
    RoleUpdateSerializer,
)


def get_workspace_membership(request, workspace_id):
    return get_object_or_404(
        WorkspaceMember.objects.select_related(
            "workspace",
            "user"
        ),
        workspace_id=workspace_id,
        user=request.user
    )


def require_manager(membership):
    if membership.role not in ["owner", "admin"]:
        raise PermissionDenied(
            "Only owners and admins can manage members."
        )


def log_activity(
    workspace,
    user,
    action,
    entity_type,
    entity_id,
    details
):
    ActivityLog.objects.create(
        workspace=workspace,
        user=user,
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        details=details
    )


class MemberListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, workspace_id):
        membership = get_workspace_membership(
            request,
            workspace_id
        )

        members = WorkspaceMember.objects.filter(
            workspace=membership.workspace
        ).select_related("user").order_by("joined_at")

        serializer = MemberSerializer(
            members,
            many=True
        )

        return Response(serializer.data)


class MemberDetailView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def patch(self, request, workspace_id, member_id):
        get_object_or_404(
            Workspace.objects.select_for_update(),
            pk=workspace_id,
            memberships__user=request.user
        )

        membership = get_workspace_membership(
            request,
            workspace_id
        )

        require_manager(membership)

        target = get_object_or_404(
            WorkspaceMember,
            id=member_id,
            workspace_id=workspace_id
        )

        if (
            target.role == "owner"
            or target.user_id == membership.workspace.owner_id
        ):
            raise PermissionDenied(
                "The owner's role cannot be changed."
            )

        if target.user_id == request.user.id:
            raise PermissionDenied(
                "You cannot change your own role."
            )

        serializer = RoleUpdateSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        old_role = target.role

        target.role = serializer.validated_data["role"]

        target.save(update_fields=["role"])

        log_activity(
            membership.workspace,
            request.user,
            "role_changed",
            "member",
            target.id,
            {
                "username": target.user.username,
                "old_role": old_role,
                "new_role": target.role
            }
        )

        return Response(
            MemberSerializer(target).data
        )

    @transaction.atomic
    def delete(self, request, workspace_id, member_id):
        get_object_or_404(
            Workspace.objects.select_for_update(),
            pk=workspace_id,
            memberships__user=request.user
        )

        membership = get_workspace_membership(
            request,
            workspace_id
        )

        require_manager(membership)

        target = get_object_or_404(
            WorkspaceMember,
            id=member_id,
            workspace_id=workspace_id
        )

        if (
            target.role == "owner"
            or target.user_id == membership.workspace.owner_id
        ):
            raise PermissionDenied(
                "The workspace owner cannot be removed."
            )

        if target.user_id == request.user.id:
            raise PermissionDenied(
                "You cannot remove yourself."
            )

        log_activity(
            membership.workspace,
            request.user,
            "member_removed",
            "member",
            target.id,
            {
                "username": target.user.username,
                "role": target.role
            }
        )

        target.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )


class InvitationListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, workspace_id):
        membership = get_workspace_membership(
            request,
            workspace_id
        )

        require_manager(membership)

        invitations = Invitation.objects.filter(
            workspace_id=workspace_id
        )

        invitations.filter(
            status="pending",
            expires_at__lte=timezone.now()
        ).update(status="expired")

        return Response(
            InvitationSerializer(
                invitations,
                many=True
            ).data
        )

    @transaction.atomic
    def post(self, request, workspace_id):
        workspace = get_object_or_404(
            Workspace.objects.select_for_update(),
            pk=workspace_id,
            memberships__user=request.user
        )

        membership = get_workspace_membership(
            request,
            workspace_id
        )

        require_manager(membership)

        serializer = InvitationSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]

        if WorkspaceMember.objects.filter(
            workspace=workspace,
            user__email__iexact=email
        ).exists():
            raise ValidationError({
                "email": "This user is already a member."
            })

        Invitation.objects.filter(
            workspace=workspace,
            status="pending",
            expires_at__lte=timezone.now()
        ).update(status="expired")

        if Invitation.objects.filter(
            workspace=workspace,
            email__iexact=email,
            status="pending"
        ).exists():
            raise ValidationError({
                "email": "A pending invitation already exists."
            })

        invitation = serializer.save(
            workspace=workspace,
            invited_by=request.user
        )

        log_activity(
            workspace,
            request.user,
            "member_invited",
            "invitation",
            invitation.id,
            {
                "email": invitation.email,
                "role": invitation.role
            }
        )

        return Response(
            InvitationSerializer(invitation).data,
            status=status.HTTP_201_CREATED
        )


class InvitationDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, token):
        invitation = get_object_or_404(
            Invitation.objects.select_related(
                "workspace",
                "invited_by"
            ),
            token=token,
            email__iexact=request.user.email
        )

        if (
            invitation.status == "pending"
            and invitation.expires_at <= timezone.now()
        ):
            invitation.status = "expired"
            invitation.save(update_fields=["status"])

        return Response(
            InvitationSerializer(invitation).data
        )


class AcceptInvitationView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, token):
        initial = get_object_or_404(
            Invitation,
            token=token,
            email__iexact=request.user.email
        )

        workspace = get_object_or_404(
            Workspace.objects.select_for_update(),
            pk=initial.workspace_id
        )

        invitation = get_object_or_404(
            Invitation.objects.select_for_update(),
            token=token,
            email__iexact=request.user.email
        )

        if invitation.status != "pending":
            raise ValidationError({
                "detail": "This invitation is no longer pending."
            })

        if invitation.expires_at <= timezone.now():
            invitation.status = "expired"
            invitation.save(update_fields=["status"])

            return Response(
                {"detail": "This invitation has expired."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if WorkspaceMember.objects.filter(
            workspace=workspace,
            user=request.user
        ).exists():
            raise ValidationError({
                "detail": "You are already a workspace member."
            })

        member = WorkspaceMember.objects.create(
            workspace=workspace,
            user=request.user,
            role=invitation.role
        )

        invitation.status = "accepted"

        invitation.save(update_fields=["status"])

        log_activity(
            workspace,
            request.user,
            "member_joined",
            "member",
            member.id,
            {
                "username": request.user.username,
                "role": member.role
            }
        )

        return Response({
            "message": "Invitation accepted successfully.",
            "workspace_id": workspace.id,
            "role": member.role
        })


class CancelInvitationView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def delete(self, request, workspace_id, invitation_id):
        get_object_or_404(
            Workspace.objects.select_for_update(),
            pk=workspace_id,
            memberships__user=request.user
        )

        membership = get_workspace_membership(
            request,
            workspace_id
        )

        require_manager(membership)

        invitation = get_object_or_404(
            Invitation,
            id=invitation_id,
            workspace_id=workspace_id,
            status="pending"
        )

        invitation.delete()

        return Response(
            status=status.HTTP_204_NO_CONTENT
        )