from django.contrib.auth.backends import ModelBackend

from .models import User


class EmailOrUsernameModelBackend(ModelBackend):
    def authenticate(self, request, username=None, password=None, **kwargs):
        identifier = username or kwargs.get('email') or kwargs.get(User.USERNAME_FIELD)
        if not identifier or not password:
            return None

        user = User.objects.filter(email__iexact=identifier).first()
        if user is None:
            return None

        if user.check_password(password) and self.user_can_authenticate(user):
            return user

        return None
