from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.courses.models import (
    SessionBundle, TutorAvailability, PurchasedBundle
)
from apps.users.models import TutorProfile
from datetime import time, date, timedelta
from django.utils import timezone
from decimal import Decimal

User = get_user_model()

class Command(BaseCommand):
    help = 'Create sample session bundles and tutor availability'

    def handle(self, *args, **options):
        # Create Session Bundles
        self.create_session_bundles()
        
        # Create Tutors with Availability
        self.create_tutors_with_availability()
        
        self.stdout.write(
            self.style.SUCCESS('Successfully created session bundles and tutor availability')
        )

    def create_session_bundles(self):
        """Create sample session bundles"""
        bundles_data = [
            {
                'name': 'Single Session',
                'bundle_type': 'single',
                'description': 'Perfect for trying out our Arabic lessons',
                'session_count': 1,
                'session_duration': 60,
                'price': Decimal('29.99'),
                'discount_percentage': Decimal('0'),
                'validity_days': 30,
                'is_active': True,
                'is_featured': False
            },
            {
                'name': 'Trial Package',
                'bundle_type': 'trial',
                'description': 'Get started with 3 sessions to experience our teaching method',
                'session_count': 3,
                'session_duration': 60,
                'price': Decimal('79.99'),
                'discount_percentage': Decimal('10'),
                'validity_days': 45,
                'is_active': True,
                'is_featured': False
            },
            {
                'name': 'Starter Package',
                'bundle_type': 'starter',
                'description': 'Build a solid foundation with 5 comprehensive sessions',
                'session_count': 5,
                'session_duration': 60,
                'price': Decimal('119.99'),
                'discount_percentage': Decimal('20'),
                'validity_days': 60,
                'is_active': True,
                'is_featured': False
            },
            {
                'name': 'Standard Package',
                'bundle_type': 'standard',
                'description': 'Our most popular choice - 10 sessions for serious learners',
                'session_count': 10,
                'session_duration': 60,
                'price': Decimal('199.99'),
                'discount_percentage': Decimal('33'),
                'validity_days': 90,
                'is_active': True,
                'is_featured': True
            },
            {
                'name': 'Premium Package',
                'bundle_type': 'premium',
                'description': 'Intensive learning with 20 sessions for fluency goals',
                'session_count': 20,
                'session_duration': 60,
                'price': Decimal('349.99'),
                'discount_percentage': Decimal('42'),
                'validity_days': 120,
                'is_active': True,
                'is_featured': False
            },
            {
                'name': 'Unlimited Monthly',
                'bundle_type': 'unlimited',
                'description': 'Unlimited sessions for 30 days - perfect for immersion',
                'session_count': 0,  # 0 means unlimited
                'session_duration': 60,
                'price': Decimal('299.99'),
                'discount_percentage': Decimal('0'),
                'validity_days': 30,
                'is_active': True,
                'is_featured': False
            }
        ]

        for bundle_data in bundles_data:
            SessionBundle.objects.get_or_create(
                name=bundle_data['name'],
                defaults=bundle_data
            )
            self.stdout.write(f"Created bundle: {bundle_data['name']}")

    def create_tutors_with_availability(self):
        """Create sample tutors with availability schedules"""
        
        # Create tutors
        tutors_data = [
            {
                'username': 'ahmed_tutor',
                'email': 'ahmed.tutor@learnarabic.ai',
                'first_name': 'Ahmed',
                'last_name': 'Al-Mahmoud',
                'role': 'tutor',
                'is_verified': True,
                'tutor_profile': {
                    'bio': 'Native Arabic speaker with 8 years of teaching experience. Specialized in Modern Standard Arabic and Levantine dialect.',
                    'experience_years': 8,
                    'education': 'MA in Arabic Literature from Damascus University, TESOL Certificate',
                    'specializations': ['Modern Standard Arabic', 'Levantine Dialect', 'Business Arabic'],
                    'status': 'approved',
                    'hourly_rate': Decimal('35.00'),
                    'rating': Decimal('4.9')
                },
                'availability': [
                    # Monday
                    {'weekday': 0, 'start_time': time(9, 0), 'end_time': time(12, 0)},
                    {'weekday': 0, 'start_time': time(14, 0), 'end_time': time(18, 0)},
                    # Tuesday
                    {'weekday': 1, 'start_time': time(10, 0), 'end_time': time(16, 0)},
                    # Wednesday
                    {'weekday': 2, 'start_time': time(9, 0), 'end_time': time(13, 0)},
                    {'weekday': 2, 'start_time': time(15, 0), 'end_time': time(19, 0)},
                    # Thursday
                    {'weekday': 3, 'start_time': time(11, 0), 'end_time': time(17, 0)},
                    # Friday
                    {'weekday': 4, 'start_time': time(9, 0), 'end_time': time(14, 0)},
                ]
            },
            {
                'username': 'sarah_tutor',
                'email': 'sarah.tutor@learnarabic.ai',
                'first_name': 'Sarah',
                'last_name': 'Al-Zahra',
                'role': 'tutor',
                'is_verified': True,
                'tutor_profile': {
                    'bio': 'Certified Arabic instructor with expertise in Gulf Arabic and Islamic studies. Passionate about helping students connect with Arab culture.',
                    'experience_years': 6,
                    'education': 'BA in Islamic Studies, Advanced Arabic Teaching Certificate',
                    'specializations': ['Gulf Arabic', 'Islamic Arabic', 'Cultural Studies'],
                    'status': 'approved',
                    'hourly_rate': Decimal('32.00'),
                    'rating': Decimal('4.8')
                },
                'availability': [
                    # Monday
                    {'weekday': 0, 'start_time': time(13, 0), 'end_time': time(19, 0)},
                    # Tuesday
                    {'weekday': 1, 'start_time': time(9, 0), 'end_time': time(15, 0)},
                    # Wednesday
                    {'weekday': 2, 'start_time': time(12, 0), 'end_time': time(18, 0)},
                    # Thursday
                    {'weekday': 3, 'start_time': time(8, 0), 'end_time': time(14, 0)},
                    # Saturday
                    {'weekday': 5, 'start_time': time(10, 0), 'end_time': time(16, 0)},
                    # Sunday
                    {'weekday': 6, 'start_time': time(14, 0), 'end_time': time(20, 0)},
                ]
            },
            {
                'username': 'omar_tutor',
                'email': 'omar.tutor@learnarabic.ai',
                'first_name': 'Omar',
                'last_name': 'Al-Hassan',
                'role': 'tutor',
                'is_verified': True,
                'tutor_profile': {
                    'bio': 'Professional Arabic language coach specializing in conversation and pronunciation. Helps students build confidence in speaking.',
                    'experience_years': 5,
                    'education': 'MA in Applied Linguistics, Arabic Language Teaching Diploma',
                    'specializations': ['Conversation Practice', 'Pronunciation', 'Egyptian Arabic'],
                    'status': 'approved',
                    'hourly_rate': Decimal('28.00'),
                    'rating': Decimal('4.7')
                },
                'availability': [
                    # Monday
                    {'weekday': 0, 'start_time': time(10, 0), 'end_time': time(14, 0)},
                    # Wednesday
                    {'weekday': 2, 'start_time': time(16, 0), 'end_time': time(20, 0)},
                    # Thursday
                    {'weekday': 3, 'start_time': time(9, 0), 'end_time': time(15, 0)},
                    # Friday
                    {'weekday': 4, 'start_time': time(15, 0), 'end_time': time(19, 0)},
                    # Saturday
                    {'weekday': 5, 'start_time': time(8, 0), 'end_time': time(12, 0)},
                    {'weekday': 5, 'start_time': time(14, 0), 'end_time': time(18, 0)},
                ]
            }
        ]

        for tutor_data in tutors_data:
            # Create or get user
            availability_data = tutor_data.pop('availability')
            tutor_profile_data = tutor_data.pop('tutor_profile')
            
            tutor, created = User.objects.get_or_create(
                email=tutor_data['email'],
                defaults=tutor_data
            )
            
            if created:
                self.stdout.write(f"Created tutor: {tutor.full_name}")
            
            # Create or update tutor profile
            tutor_profile, profile_created = TutorProfile.objects.get_or_create(
                user=tutor,
                defaults=tutor_profile_data
            )
            
            if profile_created:
                self.stdout.write(f"Created tutor profile for: {tutor.full_name}")
            
            # Create availability slots
            for slot_data in availability_data:
                slot_data['tutor'] = tutor
                slot_data['tutor_timezone'] = 'UTC'
                slot_data['is_available'] = True
                slot_data['is_recurring'] = True
                slot_data['valid_from'] = date.today()
                
                availability, av_created = TutorAvailability.objects.get_or_create(
                    tutor=tutor,
                    weekday=slot_data['weekday'],
                    start_time=slot_data['start_time'],
                    end_time=slot_data['end_time'],
                    defaults=slot_data
                )
                
                if av_created:
                    self.stdout.write(
                        f"Created availability for {tutor.full_name}: "
                        f"{availability.get_weekday_display()} "
                        f"{slot_data['start_time']}-{slot_data['end_time']}"
                    )