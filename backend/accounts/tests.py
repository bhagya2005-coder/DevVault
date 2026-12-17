from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken

User = get_user_model()


class HealthCheckTests(APITestCase):

    def test_health_check_is_public(self):
        response = self.client.get("/api/health/")

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["status"],
            "success"
        )

class RegistrationTests(APITestCase):

    def setUp(self):
        self.url = reverse("register")

        self.valid_data = {
            "username": "test_developer",
            "email": "developer@example.com",
            "password": "Cedar!Orbit7_River",
            "password_confirm": "Cedar!Orbit7_River"
        }

    def test_successful_registration(self):
        response = self.client.post(
            self.url,
            self.valid_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        user = User.objects.get(
            username="test_developer"
        )

        self.assertEqual(
            user.email,
            self.valid_data["email"]
        )

        self.assertTrue(
            user.check_password(self.valid_data["password"])
        )

        self.assertNotEqual(
            user.password,
            self.valid_data["password"]
        )

        self.assertNotIn("password", response.data)
        self.assertNotIn("password_confirm", response.data)

        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

    def test_duplicate_username(self):
        User.objects.create_user(
            username="test_developer",
            email="existing@example.com",
            password="Existing!Password123"
        )

        response = self.client.post(
            self.url,
            self.valid_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("username", response.data)

    def test_duplicate_email(self):
        User.objects.create_user(
            username="existing_user",
            email="developer@example.com",
            password="Existing!Password123"
        )

        response = self.client.post(
            self.url,
            self.valid_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("email", response.data)

    def test_password_mismatch(self):
        self.valid_data["password_confirm"] = "Different!Password123"

        response = self.client.post(
            self.url,
            self.valid_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("password_confirm", response.data)

    def test_weak_password(self):
        self.valid_data["password"] = "123"
        self.valid_data["password_confirm"] = "123"

        response = self.client.post(
            self.url,
            self.valid_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("password", response.data)

    def test_missing_email(self):
        self.valid_data.pop("email")

        response = self.client.post(
            self.url,
            self.valid_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("email", response.data)

class LoginTests(APITestCase):

    def setUp(self):
        self.url = reverse("login")

        self.password = "Test!Developer789"

        self.user = User.objects.create_user(
            username="login_test_user",
            email="login@example.com",
            password=self.password
        )

    def test_successful_login(self):
        response = self.client.post(
            self.url,
            {
                "username": self.user.username,
                "password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

        self.assertTrue(response.data["access"])
        self.assertTrue(response.data["refresh"])

    def test_login_with_wrong_password(self):
        response = self.client.post(
            self.url,
            {
                "username": self.user.username,
                "password": "WrongPassword123"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

        self.assertNotIn("access", response.data)
        self.assertNotIn("refresh", response.data)

    def test_login_with_nonexistent_user(self):
        response = self.client.post(
            self.url,
            {
                "username": "nonexistent_user",
                "password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

        self.assertNotIn("access", response.data)
        self.assertNotIn("refresh", response.data)

class RefreshTokenTests(APITestCase):

    def setUp(self):
        self.url = reverse("token_refresh")

        self.user = User.objects.create_user(
            username="refresh_test_user",
            email="refresh@example.com",
            password="Test!Developer789"
        )

        self.refresh = RefreshToken.for_user(self.user)

        self.refresh_token = str(self.refresh)
        self.access_token = str(self.refresh.access_token)

    def test_successful_token_refresh(self):
        response = self.client.post(
            self.url,
            {"refresh": self.refresh_token},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

        self.assertNotEqual(
            response.data["access"],
            self.access_token
        )

        self.assertNotEqual(
            response.data["refresh"],
            self.refresh_token
        )

        self.assertTrue(
            BlacklistedToken.objects.filter(
                token__jti=self.refresh["jti"]
            ).exists()
        )

    def test_reuse_blacklisted_refresh_token(self):
        first_response = self.client.post(
            self.url,
            {"refresh": self.refresh_token},
            format="json"
        )

        self.assertEqual(
            first_response.status_code,
            status.HTTP_200_OK
        )

        second_response = self.client.post(
            self.url,
            {"refresh": self.refresh_token},
            format="json"
        )

        self.assertEqual(
            second_response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

        self.assertEqual(
            second_response.data["code"],
            "token_not_valid"
        )

    def test_access_token_used_as_refresh_token(self):
        response = self.client.post(
            self.url,
            {"refresh": self.access_token},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

        self.assertEqual(
            response.data["code"],
            "token_not_valid"
        )

class UserProfileTests(APITestCase):

    def setUp(self):
        self.url = reverse("user_profile")

        self.user = User.objects.create_user(
            username="profile_test_user",
            email="profile@example.com",
            password="Test!Developer789",
            bio="Original profile bio."
        )

        self.other_user = User.objects.create_user(
            username="another_test_user",
            email="another@example.com",
            password="Test!Developer789",
            bio="Another user's original bio."
        )

        self.refresh = RefreshToken.for_user(self.user)
        self.access_token = str(self.refresh.access_token)

    def authenticate_user(self):
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {self.access_token}"
        )

    def test_profile_without_authentication(self):
        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_get_authenticated_profile(self):
        self.authenticate_user()

        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(response.data["id"], self.user.id)
        self.assertEqual(
            response.data["username"],
            self.user.username
        )
        self.assertEqual(
            response.data["email"],
            self.user.email
        )

        self.assertNotIn("password", response.data)

    def test_update_profile(self):
        self.authenticate_user()

        response = self.client.patch(
            self.url,
            {
                "bio": "Full-stack developer.",
                "github_url": "https://github.com/test-developer"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()

        self.assertEqual(
            self.user.bio,
            "Full-stack developer."
        )

        self.assertEqual(
            self.user.github_url,
            "https://github.com/test-developer"
        )

    def test_user_profile_isolation(self):
        self.authenticate_user()

        response = self.client.patch(
            self.url,
            {
                "id": self.other_user.id,
                "username": self.other_user.username,
                "email": self.other_user.email,
                "bio": "Updated authenticated user bio."
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()
        self.other_user.refresh_from_db()

        self.assertEqual(response.data["id"], self.user.id)

        self.assertEqual(
            self.user.username,
            "profile_test_user"
        )

        self.assertEqual(
            self.user.email,
            "profile@example.com"
        )

        self.assertEqual(
            self.user.bio,
            "Updated authenticated user bio."
        )

        self.assertEqual(
            self.other_user.bio,
            "Another user's original bio."
        )

    def test_privilege_escalation_protection(self):
        self.authenticate_user()

        response = self.client.patch(
            self.url,
            {
                "is_staff": True,
                "is_superuser": True,
                "bio": "Privilege escalation test."
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()

        self.assertFalse(self.user.is_staff)
        self.assertFalse(self.user.is_superuser)

        self.assertEqual(
            self.user.bio,
            "Privilege escalation test."
        )

class LogoutTests(APITestCase):

    def setUp(self):
        self.url = reverse("logout")
        self.refresh_url = reverse("token_refresh")

        self.user = User.objects.create_user(
            username="logout_test_user",
            email="logout@example.com",
            password="Test!Developer789"
        )

        self.other_user = User.objects.create_user(
            username="other_logout_user",
            email="otherlogout@example.com",
            password="Test!Developer789"
        )

        self.refresh = RefreshToken.for_user(self.user)
        self.refresh_token = str(self.refresh)
        self.access_token = str(self.refresh.access_token)

        self.other_refresh = RefreshToken.for_user(
            self.other_user
        )

    def authenticate_user(self):
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {self.access_token}"
        )

    def test_successful_logout(self):
        self.authenticate_user()

        response = self.client.post(
            self.url,
            {"refresh": self.refresh_token},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["message"],
            "Logout successful."
        )

        self.assertTrue(
            BlacklistedToken.objects.filter(
                token__jti=self.refresh["jti"]
            ).exists()
        )

        # Remove the Authorization header
        self.client.credentials()

        refresh_response = self.client.post(
            self.refresh_url,
            {"refresh": self.refresh_token},
            format="json"
        )

        self.assertEqual(
            refresh_response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_logout_without_authentication(self):
        response = self.client.post(
            self.url,
            {"refresh": self.refresh_token},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

        self.assertFalse(
            BlacklistedToken.objects.filter(
                token__jti=self.refresh["jti"]
            ).exists()
        )

    def test_logout_with_invalid_refresh_token(self):
        self.authenticate_user()

        response = self.client.post(
            self.url,
            {"refresh": "invalid_fake_refresh_token"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("refresh", response.data)

    def test_logout_with_another_users_token(self):
        self.authenticate_user()

        response = self.client.post(
            self.url,
            {"refresh": str(self.other_refresh)},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("refresh", response.data)

        self.assertFalse(
            BlacklistedToken.objects.filter(
                token__jti=self.other_refresh["jti"]
            ).exists()
        )

        # Verify the other user's token still works
        self.client.credentials()

        refresh_response = self.client.post(
            self.refresh_url,
            {"refresh": str(self.other_refresh)},
            format="json"
        )

        self.assertEqual(
            refresh_response.status_code,
            status.HTTP_200_OK
        )