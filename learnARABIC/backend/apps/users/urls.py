from django.urls import path
from .views import (
    MeView, UserListView,
    NotificationListView, NotificationMarkReadView, NotificationMarkAllReadView,
)

urlpatterns = [
    path('me/', MeView.as_view(), name='me'),
    path('', UserListView.as_view(), name='user-list'),
    path('notifications/', NotificationListView.as_view(), name='notifications'),
    path('notifications/<int:pk>/read/', NotificationMarkReadView.as_view(), name='notification-read'),
    path('notifications/read-all/', NotificationMarkAllReadView.as_view(), name='notifications-read-all'),
]
