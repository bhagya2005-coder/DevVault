from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase

from workspaces.models import Workspace, WorkspaceMember

from .models import Snippet


User = get_user_model()


class SnippetSharingTests(APITestCase):

    def setUp(self):
        self.owner = User.objects.create_user(
            username="sharing_owner",
            email="sharing_owner@example.com",
            password="TestOnly!Vault789",
        )

        self.admin = User.objects.create_user(
            username="sharing_admin",
            email="sharing_admin@example.com",
            password="TestOnly!Vault789",
        )

        self.editor = User.objects.create_user(
            username="sharing_editor",
            email="sharing_editor@example.com",
            password="TestOnly!Vault789",
        )

        self.viewer = User.objects.create_user(
            username="sharing_viewer",
            email="sharing_viewer@example.com",
            password="TestOnly!Vault789",
        )

        self.outsider = User.objects.create_user(
            username="sharing_outsider",
            email="sharing_outsider@example.com",
            password="TestOnly!Vault789",
        )

        self.workspace = Workspace.objects.create(
            name="Sharing Test Workspace",
            owner=self.owner,
        )

        for user, role in [
            (self.owner, "owner"),
            (self.admin, "admin"),
            (self.editor, "editor"),
            (self.viewer, "viewer"),
        ]:
            WorkspaceMember.objects.update_or_create(
                workspace=self.workspace,
                user=user,
                defaults={"role": role},
            )

        self.snippet = Snippet.objects.create(
            workspace=self.workspace,
            author=self.owner,
            title="Binary Search",
            description="Search a sorted array.",
            code="print('Hello DevVault')",
            language="python",
        )

        self.sharing_url = reverse(
            "snippet-sharing",
            kwargs={
                "workspace_id": self.workspace.id,
                "snippet_id": self.snippet.id,
            },
        )

    def enable_sharing(self):
        self.client.force_authenticate(
            user=self.owner
        )

        response = self.client.post(
            self.sharing_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        return response.data["share_token"]

    def public_url(self, token):
        return reverse(
            "public-snippet",
            kwargs={"token": token},
        )

    def test_snippet_is_private_initially(self):
        self.assertFalse(self.snippet.is_public)
        self.assertIsNone(self.snippet.share_token)

    def test_owner_can_enable_sharing(self):
        token = self.enable_sharing()

        self.snippet.refresh_from_db()

        self.assertTrue(self.snippet.is_public)

        self.assertEqual(
            str(self.snippet.share_token),
            token,
        )

    def test_admin_can_manage_sharing(self):
        self.client.force_authenticate(
            user=self.admin
        )

        response = self.client.post(
            self.sharing_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        response = self.client.delete(
            self.sharing_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.snippet.refresh_from_db()

        self.assertFalse(self.snippet.is_public)
        self.assertIsNone(self.snippet.share_token)

    def test_editor_cannot_manage_sharing(self):
        self.client.force_authenticate(
            user=self.editor
        )

        for method in [
            self.client.get,
            self.client.post,
            self.client.delete,
        ]:
            response = method(self.sharing_url)

            self.assertEqual(
                response.status_code,
                status.HTTP_403_FORBIDDEN,
            )

    def test_viewer_cannot_manage_sharing(self):
        self.client.force_authenticate(
            user=self.viewer
        )

        for method in [
            self.client.get,
            self.client.post,
            self.client.delete,
        ]:
            response = method(self.sharing_url)

            self.assertEqual(
                response.status_code,
                status.HTTP_403_FORBIDDEN,
            )

    def test_outsider_cannot_manage_sharing(self):
        self.client.force_authenticate(
            user=self.outsider
        )

        for method in [
            self.client.get,
            self.client.post,
            self.client.delete,
        ]:
            response = method(self.sharing_url)

            self.assertEqual(
                response.status_code,
                status.HTTP_403_FORBIDDEN,
            )

    def test_unauthenticated_user_cannot_manage_sharing(self):
        response = self.client.post(
            self.sharing_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_public_snippet_without_authentication(self):
        token = self.enable_sharing()

        self.client.force_authenticate(user=None)

        response = self.client.get(
            self.public_url(token)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["title"],
            self.snippet.title,
        )

        self.assertEqual(
            response.data["code"],
            self.snippet.code,
        )

    def test_public_response_does_not_expose_private_fields(self):
        token = self.enable_sharing()

        self.client.force_authenticate(user=None)

        response = self.client.get(
            self.public_url(token)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        for field in [
            "workspace",
            "author",
            "email",
            "share_token",
            "members",
            "comments",
        ]:
            self.assertNotIn(
                field,
                response.data,
            )

    def test_disable_sharing_revokes_link(self):
        token = self.enable_sharing()

        response = self.client.delete(
            self.sharing_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.snippet.refresh_from_db()

        self.assertFalse(self.snippet.is_public)
        self.assertIsNone(self.snippet.share_token)

        self.client.force_authenticate(user=None)

        response = self.client.get(
            self.public_url(token)
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_reenable_sharing_generates_new_token(self):
        old_token = self.enable_sharing()

        response = self.client.delete(
            self.sharing_url
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        new_token = self.enable_sharing()

        self.assertNotEqual(
            old_token,
            new_token,
        )

        self.client.force_authenticate(user=None)

        old_response = self.client.get(
            self.public_url(old_token)
        )

        new_response = self.client.get(
            self.public_url(new_token)
        )

        self.assertEqual(
            old_response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

        self.assertEqual(
            new_response.status_code,
            status.HTTP_200_OK,
        )

    def test_repeated_enable_preserves_token(self):
        first_token = self.enable_sharing()
        second_token = self.enable_sharing()

        self.assertEqual(
            first_token,
            second_token,
        )

    def test_public_endpoint_is_read_only(self):
        token = self.enable_sharing()

        self.client.force_authenticate(user=None)

        response = self.client.patch(
            self.public_url(token),
            {"code": "Modified code"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_405_METHOD_NOT_ALLOWED,
        )

        self.snippet.refresh_from_db()

        self.assertEqual(
            self.snippet.code,
            "print('Hello DevVault')",
        )