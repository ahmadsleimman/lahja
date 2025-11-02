"""
Test the session credit system end-to-end
"""

from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.courses.models import SessionBundle, PurchasedBundle
from apps.tutoring.models import BookingRequest
from apps.users.models import TutorProfile
from django.utils import timezone
from datetime import timedelta

User = get_user_model()


class Command(BaseCommand):
    help = 'Test session credit system functionality'

    def handle(self, *args, **options):
        self.stdout.write("Testing Session Credit System")
        self.stdout.write("=" * 50)

        # Clean up any existing test data first
        self.stdout.write("Cleaning up existing test data...")
        User.objects.filter(email__in=['test_student@example.com', 'test_tutor@example.com']).delete()

        # Get or create a test student
        student, created = User.objects.get_or_create(
            email='test_student@example.com',
            defaults={
                'username': 'test_student',
                'first_name': 'Test',
                'last_name': 'Student',
                'role': 'student'
            }
        )
        if created:
            student.set_password('password123')
            student.save()

        # Get or create a test tutor
        tutor, created = User.objects.get_or_create(
            email='test_tutor@example.com',
            defaults={
                'username': 'test_tutor',
                'first_name': 'Test',
                'last_name': 'Tutor',
                'role': 'tutor'
            }
        )
        if created:
            tutor.set_password('password123')
            tutor.save()
            # Create tutor profile
            tutor_profile, _ = TutorProfile.objects.get_or_create(
                user=tutor,
                defaults={
                    'hourly_rate': 25.00,
                    'bio': 'Test tutor for session credit system',
                    'specializations': ['conversation', 'grammar'],
                    'experience_years': 3,
                    'education': 'Arabic Language Teaching Certificate'
                }
            )

        # 1. Test: Check initial credits (should be 0)
        self.stdout.write("\n1. Checking initial session credits...")
        initial_credits = BookingRequest.get_user_session_credits(student)
        self.stdout.write(f"   Initial credits: {initial_credits}")
        assert initial_credits == 0, "Student should have 0 credits initially"

        # 2. Test: Purchase a session bundle
        self.stdout.write("\n2. Purchasing session bundle...")
        bundle = SessionBundle.objects.filter(bundle_type='starter').first()
        if not bundle:
            self.stdout.write(self.style.ERROR("No starter bundle found"))
            return

        purchased_bundle = PurchasedBundle.objects.create(
            student=student,
            bundle=bundle,
            sessions_remaining=bundle.session_count,
            expires_at=timezone.now() + timedelta(days=bundle.validity_days),
            payment_amount=bundle.price,
            payment_transaction_id='test_payment_001'
        )
        self.stdout.write(f"   Purchased: {bundle.name} ({bundle.session_count} sessions)")

        # 3. Test: Check credits after purchase
        self.stdout.write("\n3. Checking credits after purchase...")
        credits_after_purchase = BookingRequest.get_user_session_credits(student)
        self.stdout.write(f"   Credits after purchase: {credits_after_purchase}")
        assert credits_after_purchase == bundle.session_count, f"Should have {bundle.session_count} credits"

        # 4. Test: Check if user can book
        self.stdout.write("\n4. Checking if user can book...")
        can_book = BookingRequest.can_user_book(student)
        self.stdout.write(f"   Can book: {can_book}")
        assert can_book, "Student should be able to book with available credits"

        # 5. Test: Create a booking request
        self.stdout.write("\n5. Creating booking request...")
        booking_request = BookingRequest.objects.create(
            student=student,
            tutor=tutor_profile,
            session_type='conversation',
            duration_minutes=60,
            preferred_date=timezone.now().date() + timedelta(days=1),
            preferred_time=timezone.now().time(),
            learning_goals='Test conversation practice',
            uses_session_credit=True
        )
        self.stdout.write(f"   Booking created: {booking_request.id}")
        self.stdout.write(f"   Assigned bundle: {booking_request.session_bundle}")

        # 6. Test: Simulate tutor accepting booking (consume credit)
        self.stdout.write("\n6. Simulating tutor acceptance...")
        success = booking_request.consume_session_credit()
        self.stdout.write(f"   Credit consumed: {success}")
        
        # Check remaining credits
        remaining_credits = BookingRequest.get_user_session_credits(student)
        self.stdout.write(f"   Remaining credits: {remaining_credits}")
        assert remaining_credits == (bundle.session_count - 1), f"Should have {bundle.session_count - 1} credits remaining"

        # 7. Test: Simulate booking cancellation (refund credit)
        self.stdout.write("\n7. Simulating booking cancellation...")
        refund_success = booking_request.refund_session_credit()
        self.stdout.write(f"   Credit refunded: {refund_success}")
        
        # Check credits after refund
        refunded_credits = BookingRequest.get_user_session_credits(student)
        self.stdout.write(f"   Credits after refund: {refunded_credits}")
        assert refunded_credits == bundle.session_count, f"Should have {bundle.session_count} credits after refund"

        # 8. Test: Use all credits
        self.stdout.write("\n8. Testing credit exhaustion...")
        for i in range(bundle.session_count):
            purchased_bundle.use_session()
            
        final_credits = BookingRequest.get_user_session_credits(student)
        can_book_after_exhaustion = BookingRequest.can_user_book(student)
        self.stdout.write(f"   Final credits: {final_credits}")
        self.stdout.write(f"   Can book after exhaustion: {can_book_after_exhaustion}")
        assert final_credits == 0, "Should have 0 credits after using all"
        assert not can_book_after_exhaustion, "Should not be able to book with 0 credits"

        # Cleanup
        self.stdout.write("\n9. Cleaning up test data...")
        BookingRequest.objects.filter(student=student).delete()
        PurchasedBundle.objects.filter(student=student).delete()
        
        self.stdout.write(self.style.SUCCESS("\n✅ All session credit tests passed!"))
        self.stdout.write("Session credit system is working correctly.")