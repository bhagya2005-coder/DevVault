from django.db import models
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):
    email = models.EmailField(unique=True)

    bio = models.TextField(
        blank=True,
        max_length=500
    )

    github_url = models.URLField(
        blank=True,
        max_length=255
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.username