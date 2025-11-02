from django.urls import path
from . import views
from . import session_bundle_views
from . import booking_eligibility

app_name = 'subscriptions'

urlpatterns = [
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
    
    # Session Bundle Management
    path('session-bundles/', session_bundle_views.list_session_bundles, name='list_session_bundles'),
    path('session-bundles/purchase/', session_bundle_views.purchase_session_bundle, name='purchase_session_bundle'),
    path('session-credits/', session_bundle_views.user_session_credits, name='user_session_credits'),
    path('my-bundles/', session_bundle_views.user_session_bundles, name='user_session_bundles'),
    
    # Enhanced Booking Eligibility System
    path('check-booking-eligibility/', booking_eligibility.check_booking_eligibility, name='check_booking_eligibility'),
    path('validate-booking-request/', booking_eligibility.validate_booking_request, name='validate_booking_request'),
    path('create-booking-request/', booking_eligibility.create_booking_request, name='create_booking_request'),
    path('booking-summary/', booking_eligibility.get_user_booking_summary, name='get_user_booking_summary'),
    
    # Legacy endpoint for backwards compatibility
    path('booking-eligibility/', session_bundle_views.check_booking_eligibility, name='legacy_booking_eligibility'),
]