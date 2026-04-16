from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    DialectViewSet, HobbyViewSet,
    StudentViewSet, TeacherViewSet,
    ProductViewSet, TransactionViewSet,
    StudentDialectViewSet, SessionViewSet,
    StudentFeedbackViewSet, TeacherFeedbackViewSet,
    AvailabilityViewSet
)

app_name = 'lahja'

# Create router and register viewsets
router = DefaultRouter()
router.register(r'dialects', DialectViewSet, basename='dialect')
router.register(r'hobbies', HobbyViewSet, basename='hobby')
router.register(r'students', StudentViewSet, basename='student')
router.register(r'teachers', TeacherViewSet, basename='teacher')
router.register(r'products', ProductViewSet, basename='product')
router.register(r'transactions', TransactionViewSet, basename='transaction')
router.register(r'student-dialects', StudentDialectViewSet, basename='student-dialect')
router.register(r'sessions', SessionViewSet, basename='session')
router.register(r'student-feedback', StudentFeedbackViewSet, basename='student-feedback')
router.register(r'teacher-feedback', TeacherFeedbackViewSet, basename='teacher-feedback')
router.register(r'availability', AvailabilityViewSet, basename='availability')

urlpatterns = [
    path('', include(router.urls)),
]
