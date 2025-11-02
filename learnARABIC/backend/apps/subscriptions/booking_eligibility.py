"""
Enhanced Booking Eligibility System
Ensures users can only book sessions if they have valid session credits
"""

from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.utils import timezone
from datetime import datetime, timedelta
from django.db import models
from django.db.models import Sum, Q

from apps.courses.models import SessionBundle, PurchasedBundle
from apps.tutoring.models import BookingRequest
from apps.users.models import TutorProfile
from utils.api_responses import APIResponse


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def check_booking_eligibility(request):
    """
    Check if user is eligible to book sessions
    Returns eligibility status, available credits, and suggested bundles if needed
    """
    user = request.user
    
    try:
        # Get user's active session bundles
        active_bundles = PurchasedBundle.objects.filter(
            student=user,
            status='active',
            expiry_date__gt=timezone.now()
        ).select_related('bundle')
        
        # Calculate total available session credits
        total_credits = sum(bundle.sessions_remaining for bundle in active_bundles)
        
        # Check if user has any credits
        can_book = total_credits > 0
        
        response_data = {
            'can_book': can_book,
            'total_credits': total_credits,
            'active_bundles': []
        }
        
        # Add active bundles info
        for bundle in active_bundles:
            response_data['active_bundles'].append({
                'id': bundle.id,
                'name': bundle.bundle.name,
                'sessions_remaining': bundle.sessions_remaining,
                'expiry_date': bundle.expiry_date.isoformat(),
                'bundle_type': bundle.bundle.bundle_type
            })
        
        if can_book:
            response_data['message'] = f'You have {total_credits} session credits available for booking.'
            return APIResponse.success(
                data=response_data,
                message='User is eligible to book sessions'
            )
        else:
            # User cannot book - provide suggested bundles
            suggested_bundles = SessionBundle.objects.filter(
                is_active=True
            ).order_by('price')[:3]
            
            response_data['message'] = 'You need to purchase a session bundle to book tutoring sessions.'
            response_data['suggested_bundles'] = []
            
            for bundle in suggested_bundles:
                response_data['suggested_bundles'].append({
                    'id': bundle.id,
                    'name': bundle.name,
                    'session_count': bundle.session_count,
                    'price': str(bundle.price),
                    'price_per_session': str(bundle.price_per_session),
                    'validity_days': bundle.validity_days,
                    'description': bundle.description
                })
            
            return APIResponse.error(
                message='No session credits available',
                data=response_data,
                status_code=status.HTTP_402_PAYMENT_REQUIRED
            )
    
    except Exception as e:
        return APIResponse.server_error(
            message='Error checking booking eligibility',
            details=str(e)
        )


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def validate_booking_request(request):
    """
    Validate booking request before allowing user to proceed
    """
    user = request.user
    tutor_id = request.data.get('tutor_id')
    session_date = request.data.get('preferred_date')
    session_time = request.data.get('preferred_time')
    
    try:
        # Check if user has session credits
        eligibility_response = check_booking_eligibility(request)
        if eligibility_response.status_code != 200:
            return eligibility_response
        
        # Check if tutor exists and is available
        try:
            tutor = TutorProfile.objects.get(id=tutor_id, is_available=True)
        except TutorProfile.DoesNotExist:
            return APIResponse.not_found(
                message='Tutor not found or not available'
            )
        
        # Check for scheduling conflicts
        preferred_datetime = datetime.strptime(f"{session_date} {session_time}", "%Y-%m-%d %H:%M")
        
        # Check if tutor has conflicting bookings
        conflicting_bookings = BookingRequest.objects.filter(
            tutor=tutor,
            preferred_date=session_date,
            preferred_time=session_time,
            status__in=['pending', 'accepted']
        )
        
        if conflicting_bookings.exists():
            return APIResponse.validation_error(
                message='This time slot is already booked',
                errors={'time_slot': 'Selected time is not available'}
            )
        
        # Check if it's not in the past
        if preferred_datetime < datetime.now():
            return APIResponse.validation_error(
                message='Cannot book sessions in the past',
                errors={'preferred_date': 'Date must be in the future'}
            )
        
        return APIResponse.success(
            message='Booking request is valid',
            data={
                'tutor': {
                    'id': tutor.id,
                    'name': f"{tutor.user.first_name} {tutor.user.last_name}",
                    'hourly_rate': str(tutor.hourly_rate),
                    'rating': tutor.rating
                },
                'session_info': {
                    'date': session_date,
                    'time': session_time,
                    'datetime': preferred_datetime.isoformat()
                }
            }
        )
    
    except Exception as e:
        return APIResponse.server_error(
            message='Error validating booking request',
            details=str(e)
        )


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_user_booking_summary(request):
    """
    Get comprehensive booking summary for user dashboard
    """
    user = request.user
    
    try:
        # Get session credits
        active_bundles = PurchasedBundle.objects.filter(
            student=user,
            status='active',
            expiry_date__gt=timezone.now()
        ).select_related('bundle')
        
        total_credits = sum(bundle.sessions_remaining for bundle in active_bundles)
        
        # Get recent bookings
        recent_bookings = BookingRequest.objects.filter(
            student=user
        ).select_related('tutor__user').order_by('-created_at')[:5]
        
        # Get pending bookings
        pending_bookings = BookingRequest.objects.filter(
            student=user,
            status='pending'
        ).count()
        
        # Get completed sessions count
        completed_sessions = BookingRequest.objects.filter(
            student=user,
            status='completed'
        ).count()
        
        booking_summary = {
            'session_credits': {
                'total_available': total_credits,
                'active_bundles_count': active_bundles.count(),
                'can_book': total_credits > 0
            },
            'booking_stats': {
                'pending_bookings': pending_bookings,
                'completed_sessions': completed_sessions,
                'total_bookings': BookingRequest.objects.filter(student=user).count()
            },
            'recent_bookings': []
        }
        
        # Add recent bookings details
        for booking in recent_bookings:
            booking_summary['recent_bookings'].append({
                'id': str(booking.id),
                'tutor_name': f"{booking.tutor.user.first_name} {booking.tutor.user.last_name}",
                'session_type': booking.get_session_type_display(),
                'preferred_date': booking.preferred_date.isoformat(),
                'preferred_time': booking.preferred_time.strftime('%H:%M'),
                'status': booking.get_status_display(),
                'created_at': booking.created_at.isoformat()
            })
        
        return APIResponse.success(
            data=booking_summary,
            message='Booking summary retrieved successfully'
        )
    
    except Exception as e:
        return APIResponse.server_error(
            message='Error retrieving booking summary',
            details=str(e)
        )


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def create_booking_request(request):
    """
    Create a new booking request (only if user has credits)
    """
    user = request.user
    
    try:
        # First validate the booking
        validation_response = validate_booking_request(request)
        if validation_response.status_code != 200:
            return validation_response
        
        # Get the best available bundle for this user
        active_bundle = PurchasedBundle.objects.filter(
            student=user,
            status='active',
            sessions_remaining__gt=0,
            expiry_date__gt=timezone.now()
        ).order_by('expiry_date').first()  # Use bundle expiring soonest first
        
        if not active_bundle:
            return APIResponse.payment_required(
                message='No active session credits available. Please purchase a session bundle.'
            )
        
        # Get tutor
        tutor = TutorProfile.objects.get(id=request.data.get('tutor_id'))
        
        # Create booking request
        booking_data = {
            'student': user,
            'tutor': tutor,
            'session_type': request.data.get('session_type', 'conversation'),
            'preferred_date': request.data.get('preferred_date'),
            'preferred_time': request.data.get('preferred_time'),
            'duration_minutes': request.data.get('duration_minutes', 60),
            'learning_goals': request.data.get('learning_goals', ''),
            'special_requests': request.data.get('special_requests', ''),
            'session_bundle': active_bundle,
            'uses_session_credit': True,
            'student_level': user.arabic_level if hasattr(user, 'arabic_level') else 'A1'
        }
        
        booking_request = BookingRequest.objects.create(**booking_data)
        
        # Deduct session credit (reserve it for this booking)
        active_bundle.sessions_remaining -= 1
        active_bundle.save()
        
        return APIResponse.success(
            data={
                'booking_id': str(booking_request.id),
                'status': booking_request.status,
                'tutor_name': f"{tutor.user.first_name} {tutor.user.last_name}",
                'session_date': booking_request.preferred_date.isoformat(),
                'session_time': booking_request.preferred_time.strftime('%H:%M'),
                'remaining_credits': active_bundle.sessions_remaining
            },
            message='Booking request created successfully. Waiting for tutor confirmation.'
        )
    
    except Exception as e:
        return APIResponse.server_error(
            message='Error creating booking request',
            details=str(e)
        )