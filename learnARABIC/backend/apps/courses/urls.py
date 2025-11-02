from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    DashboardAPIView, CourseViewSet, BookingViewSet, 
    SessionViewSet, PlacementTestViewSet, SessionBundleViewSet,
    PurchasedBundleViewSet, TutorAvailabilityViewSet, 
    BookingRequestViewSet, DirectSessionViewSet
)

router = DefaultRouter()
router.register(r'courses', CourseViewSet, basename='course')
router.register(r'bookings', BookingViewSet, basename='booking')
router.register(r'sessions', SessionViewSet, basename='session')
router.register(r'placement-tests', PlacementTestViewSet, basename='placement-test')
router.register(r'bundles', SessionBundleViewSet, basename='bundle')
router.register(r'purchased-bundles', PurchasedBundleViewSet, basename='purchased-bundle')
router.register(r'availability', TutorAvailabilityViewSet, basename='availability')
router.register(r'booking-requests', BookingRequestViewSet, basename='booking-request')
router.register(r'direct-sessions', DirectSessionViewSet, basename='direct-session')

urlpatterns = [
    path('dashboard/', DashboardAPIView.as_view(), name='dashboard'),
    path('', include(router.urls)),
]