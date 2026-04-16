from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Email is required')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('type', 'admin')
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    USER_TYPES = [
        ('student', 'Student'),
        ('lp', 'Language Partner'),
        ('coordinator', 'Coordinator'),
        ('admin', 'Admin'),
    ]

    first_name   = models.CharField(max_length=100)
    last_name    = models.CharField(max_length=100)
    email        = models.EmailField(unique=True)
    phone        = models.CharField(max_length=20, blank=True, null=True)
    timezone     = models.CharField(max_length=50, default='UTC')
    country      = models.CharField(max_length=100, blank=True, null=True)
    type         = models.CharField(max_length=20, choices=USER_TYPES, default='student')
    streak_day   = models.PositiveIntegerField(default=0)
    xp           = models.PositiveIntegerField(default=0)

    is_active    = models.BooleanField(default=True)
    is_staff     = models.BooleanField(default=False)
    date_joined  = models.DateTimeField(auto_now_add=True)

    objects = UserManager()

    USERNAME_FIELD  = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']

    class Meta:
        db_table = 'users'

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.email})"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"


class Notification(models.Model):
    TYPE_CHOICES = [
        ('booking',  'Booking'),
        ('payment',  'Payment'),
        ('streak',   'Streak'),
        ('system',   'System'),
    ]

    user       = models.ForeignKey(
        'users.User', on_delete=models.CASCADE, related_name='notifications'
    )
    title      = models.CharField(max_length=255)
    body       = models.TextField()
    type       = models.CharField(max_length=20, choices=TYPE_CHOICES, default='system')
    is_read    = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user} — {self.title} ({'read' if self.is_read else 'unread'})"
