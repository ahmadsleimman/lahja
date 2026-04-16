from django.urls import path
from . import views
from . import session_bundle_views
from . import credit_views
# from . import booking_eligibility  # Temporarily disabled - requires BookingRequest model
from . import plan_views

app_name = 'subscriptions'

urlpatterns = [
    # ============ SUBSCRIPTION PLANS (AI Features) ============
    # List available subscription plans for AI features
    path('plans/', plan_views.list_subscription_plans, name='list_subscription_plans'),

    # User's current subscription
    path('my-subscription/', plan_views.get_user_subscription, name='get_user_subscription'),

    # Subscribe to a plan
    path('subscribe/', plan_views.subscribe_to_plan, name='subscribe_to_plan'),

    # Cancel subscription
    path('cancel/', plan_views.cancel_subscription, name='cancel_subscription'),

    # Check AI feature access and usage limits
    path('ai-features/check-access/', plan_views.check_ai_feature_access, name='check_ai_feature_access'),

    # ============ SESSION BUNDLES (Tutoring Credits) ============
    # Session Bundle Management
    path('session-bundles/', session_bundle_views.list_session_bundles, name='list_session_bundles'),
    path('session-bundles/purchase/', session_bundle_views.purchase_session_bundle, name='purchase_session_bundle'),
    path('session-credits/', session_bundle_views.user_session_credits, name='user_session_credits'),
    path('my-bundles/', session_bundle_views.user_session_bundles, name='user_session_bundles'),
    path('my-bundles/by-dialect/<int:dialect_id>/', session_bundle_views.user_dialect_bundles, name='user_dialect_bundles'),

    # Booking Eligibility Endpoints
    path('check-booking-eligibility/', session_bundle_views.check_booking_eligibility, name='check_booking_eligibility'),
    path('booking-eligibility/', session_bundle_views.check_booking_eligibility, name='legacy_booking_eligibility'),  # Legacy compatibility

    # ============ BUNDLE CHAT ROOMS ============
    # Chat room endpoints
    path('chat/room/', views.get_user_chat_room, name='get_user_chat_room'),
    path('chat/join/', views.join_chat_room, name='join_chat_room'),

    # Chat messages
    path('chat/room/<int:room_id>/messages/', views.get_chat_messages, name='get_chat_messages'),
    path('chat/room/<int:room_id>/send/', views.send_message, name='send_message'),
    path('chat/room/<int:room_id>/participants/', views.get_chat_participants, name='get_chat_participants'),

    # Message management
    path('chat/message/<int:message_id>/edit/', views.edit_message, name='edit_message'),
    path('chat/message/<int:message_id>/delete/', views.delete_message, name='delete_message'),

    # ============ CREDIT ECONOMY ============
    path('credit-balance/', credit_views.credit_balance, name='credit_balance'),
]