from django.urls import path
from .views import (
    CourseListView, CourseDetailView,
    UserCourseListCreateView, UserCourseDetailView,
)

urlpatterns = [
    path('', CourseListView.as_view(), name='course-list'),
    path('<int:pk>/', CourseDetailView.as_view(), name='course-detail'),
    path('my-courses/', UserCourseListCreateView.as_view(), name='my-courses'),
    path('my-courses/<int:pk>/', UserCourseDetailView.as_view(), name='my-course-detail'),
]
