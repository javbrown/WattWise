from django.db import models
from django.contrib.auth.models import User

# user profile model to store data that is not in the Django default User model
# currently just storing postcode
class UserProfile(models.Model):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="profile"
    )
    postcode = models.CharField(
        max_length=8,
        blank=True,
        default=""
    )

    def __str__(self):
        return self.user.username