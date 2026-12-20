from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase

from workspaces.models import Workspace, WorkspaceMember
from snippets.models import Snippet

from .models import Bookmark


User = get_user_model()


class BookmarkTests(APITestCase):

    @classmethod
    def setUpTestData(cls):
        cls.owner = User.objects.create_user(
            username="bookmark_owner",
            email="bookmark_owner@example.com",
        )

        cls.viewer = User.objects.create_user(
            username="bookmark_viewer",
            email="bookmark_viewer@example.com",
        )

        cls.outsider = User.objects.create_user(
            username="bookmark_outsider",
            email="bookmark_outsider@example.com",
        )

        cls.workspace = Workspace.objects.create(
            name="Bookmark Test Workspace",
            owner=cls.owner,
        )

        WorkspaceMember.objects.update_or_create(
            workspace=cls.workspace,
            user=cls.owner,
            defaults={"role": "owner"},
        )

        WorkspaceMember.objects.update_or_create(
            workspace=cls.workspace,
            user=cls.viewer,
            defaults={"role": "viewer"},
        )

        cls.snippet = Snippet.objects.create(
            workspace=cls.workspace,
            author=cls.owner,
            title="Binary Search",
            code="print('Binary Search')",
            language="python",
        )

    def setUp(self):
        self.bookmark_url = reverse(
            "snippet-bookmark",
            kwargs={
                "workspace_id": self.workspace.id,
                "snippet_id": self.snippet.id,
            },
        )

        self.list_url = reverse(
            "bookmark-list"
        )

    def test_owner_can_bookmark_snippet(self):
        self.client.force_authenticate(
            user=self.owner
        )

        response = self.client.post(
            self.bookmark_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertTrue(
            response.data["bookmarked"]
        )

        self.assertTrue(
            Bookmark.objects.filter(
                user=self.owner,
                snippet=self.snippet,
            ).exists()
        )

    def test_duplicate_bookmark_is_prevented(self):
        self.client.force_authenticate(
            user=self.owner
        )

        first_response = self.client.post(
            self.bookmark_url
        )

        second_response = self.client.post(
            self.bookmark_url
        )

        self.assertEqual(
            first_response.status_code,
            status.HTTP_201_CREATED,
        )

        self.assertEqual(
            second_response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            Bookmark.objects.filter(
                user=self.owner,
                snippet=self.snippet,
            ).count(),
            1,
        )

    def test_bookmark_can_be_removed(self):
        Bookmark.objects.create(
            user=self.owner,
            snippet=self.snippet,
        )

        self.client.force_authenticate(
            user=self.owner
        )

        response = self.client.delete(
            self.bookmark_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT,
        )

        self.assertFalse(
            Bookmark.objects.filter(
                user=self.owner,
                snippet=self.snippet,
            ).exists()
        )

    def test_bookmark_status(self):
        self.client.force_authenticate(
            user=self.owner
        )

        response = self.client.get(
            self.bookmark_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertFalse(
            response.data["bookmarked"]
        )

        self.client.post(
            self.bookmark_url
        )

        response = self.client.get(
            self.bookmark_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertTrue(
            response.data["bookmarked"]
        )

    def test_viewer_can_bookmark_snippet(self):
        self.client.force_authenticate(
            user=self.viewer
        )

        response = self.client.post(
            self.bookmark_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

    def test_outsider_cannot_bookmark_snippet(self):
        self.client.force_authenticate(
            user=self.outsider
        )

        response = self.client.post(
            self.bookmark_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

        self.assertFalse(
            Bookmark.objects.filter(
                user=self.outsider,
                snippet=self.snippet,
            ).exists()
        )

    def test_unauthenticated_access_is_denied(self):
        responses = [
            self.client.get(self.list_url),
            self.client.get(self.bookmark_url),
            self.client.post(self.bookmark_url),
            self.client.delete(self.bookmark_url),
        ]

        for response in responses:
            self.assertEqual(
                response.status_code,
                status.HTTP_401_UNAUTHORIZED,
            )

    def test_bookmarks_are_personal(self):
        Bookmark.objects.create(
            user=self.owner,
            snippet=self.snippet,
        )

        self.client.force_authenticate(
            user=self.viewer
        )

        response = self.client.get(
            self.list_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["count"],
            0,
        )

        response = self.client.get(
            self.bookmark_url
        )

        self.assertFalse(
            response.data["bookmarked"]
        )

        self.client.force_authenticate(
            user=self.owner
        )

        response = self.client.get(
            self.list_url
        )

        self.assertEqual(
            response.data["count"],
            1,
        )

        self.assertEqual(
            response.data["results"][0]["snippet"]["id"],
            self.snippet.id,
        )

    def test_user_cannot_remove_another_users_bookmark(self):
        Bookmark.objects.create(
            user=self.owner,
            snippet=self.snippet,
        )

        self.client.force_authenticate(
            user=self.viewer
        )

        response = self.client.delete(
            self.bookmark_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT,
        )

        self.assertTrue(
            Bookmark.objects.filter(
                user=self.owner,
                snippet=self.snippet,
            ).exists()
        )

    def test_removed_member_cannot_access_bookmarked_snippet(self):
        Bookmark.objects.create(
            user=self.viewer,
            snippet=self.snippet,
        )

        WorkspaceMember.objects.filter(
            workspace=self.workspace,
            user=self.viewer,
        ).delete()

        self.client.force_authenticate(
            user=self.viewer
        )

        response = self.client.get(
            self.list_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["count"],
            0,
        )

        response = self.client.get(
            self.bookmark_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )