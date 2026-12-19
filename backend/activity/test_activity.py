from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase

from workspaces.models import Workspace, WorkspaceMember
from snippets.models import Snippet

from .models import ActivityLog


User = get_user_model()


class ActivityTests(APITestCase):

    @classmethod
    def setUpTestData(cls):
        cls.owner = User.objects.create_user(
            username="activity_owner",
            email="activity_owner@example.com",
        )

        cls.member = User.objects.create_user(
            username="activity_member",
            email="activity_member@example.com",
        )

        cls.outsider = User.objects.create_user(
            username="activity_outsider",
            email="activity_outsider@example.com",
        )

        cls.workspace = Workspace.objects.create(
            name="Backend Team",
            owner=cls.owner,
        )

        cls.other_workspace = Workspace.objects.create(
            name="Private Team",
            owner=cls.outsider,
        )

        for workspace, user, role in [
            (cls.workspace, cls.owner, "owner"),
            (cls.workspace, cls.member, "viewer"),
            (
                cls.other_workspace,
                cls.outsider,
                "owner",
            ),
        ]:
            WorkspaceMember.objects.update_or_create(
                workspace=workspace,
                user=user,
                defaults={"role": role},
            )

        cls.snippet = Snippet.objects.create(
            workspace=cls.workspace,
            author=cls.owner,
            title="Binary Search",
            code="print('Binary Search')",
            language="python",
        )

        cls.activity = ActivityLog.objects.create(
            workspace=cls.workspace,
            user=cls.owner,
            action=ActivityLog.Action.SNIPPET_CREATED,
            entity_type="snippet",
            entity_id=cls.snippet.id,
            details={
                "title": "Binary Search",
                "language": "python",
                "email": "private@example.com",
                "code": "Private source code",
                "token": "test-secret-token",
            },
        )

        ActivityLog.objects.create(
            workspace=cls.workspace,
            user=cls.member,
            action=ActivityLog.Action.COMMENT_ADDED,
            entity_type="comment",
            details={
                "title": "Binary Search",
            },
        )

        ActivityLog.objects.create(
            workspace=cls.other_workspace,
            user=cls.outsider,
            action=ActivityLog.Action.WORKSPACE_CREATED,
            entity_type="workspace",
            entity_id=cls.other_workspace.id,
            details={
                "name": "Private Team",
            },
        )

    def setUp(self):
        self.workspace_url = reverse(
            "workspace-activity",
            kwargs={
                "workspace_id": self.workspace.id,
            },
        )

        self.recent_url = reverse(
            "recent-activity",
        )

    def test_owner_can_view_workspace_activity(self):
        self.client.force_authenticate(
            user=self.owner
        )

        response = self.client.get(
            self.workspace_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["count"],
            2,
        )

    def test_member_can_view_workspace_activity(self):
        self.client.force_authenticate(
            user=self.member
        )

        response = self.client.get(
            self.workspace_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["count"],
            2,
        )

    def test_outsider_cannot_view_workspace_activity(self):
        self.client.force_authenticate(
            user=self.outsider
        )

        response = self.client.get(
            self.workspace_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_unauthenticated_access_is_denied(self):
        for url in [
            self.workspace_url,
            self.recent_url,
        ]:
            response = self.client.get(url)

            self.assertEqual(
                response.status_code,
                status.HTTP_401_UNAUTHORIZED,
            )

    def test_recent_activity_workspace_isolation(self):
        self.client.force_authenticate(
            user=self.owner
        )

        response = self.client.get(
            self.recent_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["count"],
            2,
        )

        for activity in response.data["results"]:
            self.assertEqual(
                activity["workspace"],
                self.workspace.id,
            )

    def test_activity_filtering(self):
        self.client.force_authenticate(
            user=self.owner
        )

        response = self.client.get(
            self.workspace_url,
            {
                "action": "snippet_created",
            },
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["count"],
            1,
        )

        self.assertEqual(
            response.data["results"][0]["action"],
            "snippet_created",
        )

    def test_invalid_activity_filter(self):
        self.client.force_authenticate(
            user=self.owner
        )

        response = self.client.get(
            self.workspace_url,
            {
                "action": "invalid_action",
            },
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_activity_pagination(self):
        self.client.force_authenticate(
            user=self.owner
        )

        first_page = self.client.get(
            self.workspace_url,
            {
                "page": 1,
                "page_size": 1,
            },
        )

        second_page = self.client.get(
            self.workspace_url,
            {
                "page": 2,
                "page_size": 1,
            },
        )

        self.assertEqual(
            first_page.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            second_page.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            len(first_page.data["results"]),
            1,
        )

        self.assertEqual(
            len(second_page.data["results"]),
            1,
        )

        self.assertNotEqual(
            first_page.data["results"][0]["id"],
            second_page.data["results"][0]["id"],
        )

        self.assertIsNotNone(
            first_page.data["next"]
        )

        self.assertIsNotNone(
            second_page.data["previous"]
        )

    def test_private_activity_details_are_excluded(self):
        self.client.force_authenticate(
            user=self.member
        )

        response = self.client.get(
            self.workspace_url,
            {
                "action": "snippet_created",
            },
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        details = response.data["results"][0][
            "details"
        ]

        self.assertEqual(
            details["title"],
            "Binary Search",
        )

        self.assertNotIn("email", details)
        self.assertNotIn("code", details)
        self.assertNotIn("token", details)

    def test_sharing_activity_is_recorded_once(self):
        self.client.force_authenticate(
            user=self.owner
        )

        sharing_url = reverse(
            "snippet-sharing",
            kwargs={
                "workspace_id": self.workspace.id,
                "snippet_id": self.snippet.id,
            },
        )

        for _ in range(2):
            response = self.client.post(
                sharing_url
            )

            self.assertEqual(
                response.status_code,
                status.HTTP_200_OK,
            )

        self.assertEqual(
            ActivityLog.objects.filter(
                workspace=self.workspace,
                action=ActivityLog.Action.SHARING_ENABLED,
                entity_id=self.snippet.id,
            ).count(),
            1,
        )

        for _ in range(2):
            response = self.client.delete(
                sharing_url
            )

            self.assertEqual(
                response.status_code,
                status.HTTP_200_OK,
            )

        self.assertEqual(
            ActivityLog.objects.filter(
                workspace=self.workspace,
                action=ActivityLog.Action.SHARING_DISABLED,
                entity_id=self.snippet.id,
            ).count(),
            1,
        )