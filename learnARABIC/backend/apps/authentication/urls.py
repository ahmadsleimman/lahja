from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    # JWT Authentication
    path('login/', views.LoginView.as_view(), name='login'),
    path('register/', views.RegisterView.as_view(), name='register'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('logout/', views.LogoutView.as_view(), name='logout'),

    # Profile Management
    path('profile/', views.ProfileView.as_view(), name='profile'),
    path('profile/detailed/', views.UserProfileView.as_view(), name='profile_detailed'),
    path('change-password/', views.ChangePasswordView.as_view(), name='change_password'),
    path('reset-password/', views.ResetPasswordView.as_view(), name='reset_password'),

    # Email Verification
    path('verify-email/', views.VerifyEmailView.as_view(), name='verify_email'),
    path('resend-verification/', views.ResendVerificationView.as_view(), name='resend_verification'),

    # Social Authentication (Placeholder implementations)
    # path('social/', include('allauth.urls')),  # Commented out until allauth is properly configured
    path('google/', views.GoogleOAuth2LoginView.as_view(), name='google_oauth2_login'),
    path('facebook/', views.FacebookOAuth2LoginView.as_view(), name='facebook_oauth2_login'),

    # AI Placement Test
    path('placement-test/', views.PlacementTestView.as_view(), name='placement_test'),
    
    # Tutors
    path('tutors/', views.TutorsListView.as_view(), name='tutors_list'),
]