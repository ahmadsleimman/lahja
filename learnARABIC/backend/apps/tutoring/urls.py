from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views
from . import tutor_application_views

# Create router for ViewSets
router = DefaultRouter()
router.register(r'departments', views.DepartmentViewSet)
router.register(r'languages', views.LanguageViewSet)
router.register(r'dialects', views.DialectViewSet)
router.register(r'session-types', views.SessionTypeViewSet)
router.register(r'session-capacities', views.SessionCapacityViewSet)
router.register(r'session-lengths', views.SessionLengthViewSet)
router.register(r'bundles', views.BundleViewSet)
router.register(r'student-bundles', views.StudentBundleViewSet)
router.register(r'availabilities', views.UserAvailabilityViewSet)
router.register(r'sessions', views.SessionsViewSet)
router.register(r'activity-logs', views.ActivityLogViewSet)
router.register(r'google-tokens', views.GoogleTokenViewSet)
router.register(r'events', views.EventViewSet)

app_name = 'tutoring'

urlpatterns = [
    # Human Tutor Sessions (NO AI VIDEO MEETINGS)
    path('schedule-human-tutor/', views.schedule_tutor_session, name='schedule-human-tutor'),
    path('available-tutors/', views.get_available_tutors, name='available-human-tutors'),
    
    # OAuth and Calendar
    path('auth/google/', views.google_auth, name='google-auth'),
    path('auth/callback/', views.oauth2callback, name='oauth-callback'),
    
    # Student Bundle Creation
    path('student-bundles/create/', views.StudentBundleCreateAPIView.as_view(), name='create-student-bundle'),
    
    # Legacy Tutor Profile & Stats
    path('profile/', views.tutor_profile_view, name='tutor-profile'),
    path('stats/', views.tutor_stats, name='tutor-stats'),
    
    # Booking Requests (Human Tutors Only)
    path('bookings/', views.booking_requests, name='booking-requests'),
    path('bookings/<uuid:booking_id>/respond/', views.respond_to_booking, name='respond-booking'),
    path('bookings/create/', views.create_booking_request, name='create-booking'),
    
    # Sessions (Human Tutors Only)
    path('sessions/', views.tutor_sessions, name='tutor-sessions'),
    
    # Availability
    path('availability/', views.tutor_availability, name='tutor-availability'),
    
    # Reviews
    path('reviews/', views.tutor_reviews, name='tutor-reviews'),
    
    # Search (Human Tutors Only)
    path('search/', views.search_tutors, name='search-tutors'),
    
    # Tutor Applications (Human Tutors Only)
    path('applications/submit/', tutor_application_views.submit_tutor_application, name='submit-tutor-application'),
    path('applications/<uuid:application_id>/', tutor_application_views.get_application_status, name='get-application-status'),
    path('applications/', tutor_application_views.list_applications, name='list-applications'),
    
    # Include router URLs
    path('api/', include(router.urls)),
]