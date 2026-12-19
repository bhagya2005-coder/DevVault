from django.urls import path
from rest_framework.routers import DefaultRouter

from activity.views import (
    WorkspaceActivityListView,
    RecentActivityListView,
)

from .views import WorkspaceViewSet

from .team_views import (
    MemberListView,
    MemberDetailView,
    InvitationListCreateView,
    InvitationDetailView,
    AcceptInvitationView,
    CancelInvitationView,
)


router = DefaultRouter()

router.register(
    r"workspaces",
    WorkspaceViewSet,
    basename="workspace",
)


urlpatterns = [
    path(
        "workspaces/<int:workspace_id>/members/",
        MemberListView.as_view(),
        name="workspace-members",
    ),

    path(
        "workspaces/<int:workspace_id>/members/<int:member_id>/",
        MemberDetailView.as_view(),
        name="workspace-member-detail",
    ),

    path(
        "workspaces/<int:workspace_id>/invitations/",
        InvitationListCreateView.as_view(),
        name="workspace-invitations",
    ),

    path(
        "workspaces/<int:workspace_id>/invitations/<int:invitation_id>/",
        CancelInvitationView.as_view(),
        name="cancel-invitation",
    ),

    path(
        "invitations/<uuid:token>/",
        InvitationDetailView.as_view(),
        name="invitation-detail",
    ),

    path(
        "invitations/<uuid:token>/accept/",
        AcceptInvitationView.as_view(),
        name="accept-invitation",
    ),

    path(
        "workspaces/<int:workspace_id>/activity/",
        WorkspaceActivityListView.as_view(),
        name="workspace-activity",
    ),

    path(
        "activity/",
        RecentActivityListView.as_view(),
        name="recent-activity",
    ),
]

urlpatterns += router.urls