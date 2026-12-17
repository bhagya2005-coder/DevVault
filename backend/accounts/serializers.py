
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import IntegrityError, transaction
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.settings import api_settings

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    password_confirm = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    class Meta:
        model = User

        fields = [
            "id",
            "username",
            "email",
            "password",
            "password_confirm"
        ]

        read_only_fields = ["id"]

        extra_kwargs = {
            "email": {"required": True}
        }

    def validate_email(self, value):
        email = value.strip().lower()

        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError(
                "A user with this email already exists."
            )

        return email

    def validate(self, attrs):

        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError({
                "password_confirm": "Passwords do not match."
            })

        user = User(
            username=attrs["username"],
            email=attrs["email"]
        )

        try:
            validate_password(attrs["password"], user=user)

        except DjangoValidationError as error:
            raise serializers.ValidationError({
                "password": error.messages
            })

        return attrs

    def create(self, validated_data):

        validated_data.pop("password_confirm")

        try:
            with transaction.atomic():
                return User.objects.create_user(**validated_data)

        except IntegrityError:
            raise serializers.ValidationError(
                "An account could not be created due to conflicting data."
            )


class UserProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = User

        fields = [
            "id",
            "username",
            "email",
            "bio",
            "github_url",
            "date_joined",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "username",
            "email",
            "date_joined",
            "updated_at",
        ]

class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField(write_only=True)

    def validate(self, attrs):
        try:
            token = RefreshToken(attrs["refresh"])
        except TokenError:
            raise serializers.ValidationError({
                "refresh": "Invalid, expired or blacklisted refresh token."
            })

        user = self.context["request"].user

        if str(token.get(api_settings.USER_ID_CLAIM)) != str(user.pk):
            raise serializers.ValidationError({
                "refresh": "This token does not belong to the authenticated user."
            })

        self.token = token

        return attrs

    def save(self, **kwargs):
        try:
            self.token.blacklist()
        except TokenError:
            raise serializers.ValidationError({
                "refresh": "Unable to blacklist the refresh token."
            })