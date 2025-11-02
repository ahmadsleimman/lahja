from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.courses.models import Course, StudentCourse, LanguagePartnerSession
from datetime import datetime, timedelta
from django.utils import timezone

User = get_user_model()

class Command(BaseCommand):
    help = 'Create sample user data for dashboard testing'

    def handle(self, *args, **options):
        # Get or create a test user
        user, created = User.objects.get_or_create(
            email='test@example.com',
            defaults={
                'first_name': 'Ahmed',
                'last_name': 'Al-Rashid',
                'current_streak': 15,
                'total_xp': 2340,
                'lessons_completed': 28,
                'learning_goals': ['conversation', 'business_arabic']
            }
        )
        
        # Create sample courses if they don't exist
        course1, _ = Course.objects.get_or_create(
            title='Arabic Conversation Mastery',
            defaults={
                'description': 'Master everyday Arabic conversations',
                'short_description': 'Learn practical Arabic for daily conversations',
                'level': 'B1',
                'course_type': 'conversation',
                'duration_weeks': 12,
                'total_lessons': 24,
                'price': 199.99,
                'status': 'published',
                'slug': 'arabic-conversation-mastery'
            }
        )
        
        course2, _ = Course.objects.get_or_create(
            title='Business Arabic Essentials',
            defaults={
                'description': 'Professional Arabic for business contexts',
                'short_description': 'Essential Arabic vocabulary and phrases for business',
                'level': 'B2',
                'course_type': 'business',
                'duration_weeks': 8,
                'total_lessons': 16,
                'price': 299.99,
                'status': 'published',
                'slug': 'business-arabic-essentials'
            }
        )
        
        course3, _ = Course.objects.get_or_create(
            title='Arabic Grammar Fundamentals',
            defaults={
                'description': 'Solid foundation in Arabic grammar',
                'short_description': 'Master the basics of Arabic grammar structure',
                'level': 'A2',
                'course_type': 'grammar',
                'duration_weeks': 10,
                'total_lessons': 20,
                'price': 149.99,
                'status': 'published',
                'slug': 'arabic-grammar-fundamentals'
            }
        )
        
        # Enroll user in courses
        StudentCourse.objects.get_or_create(
            student=user,
            course=course1,
            defaults={
                'status': 'in_progress',
                'progress_percentage': 65,
                'last_accessed': timezone.now()
            }
        )
        
        StudentCourse.objects.get_or_create(
            student=user,
            course=course2,
            defaults={
                'status': 'enrolled',
                'progress_percentage': 25,
                'last_accessed': timezone.now() - timedelta(days=2)
            }
        )
        
        StudentCourse.objects.get_or_create(
            student=user,
            course=course3,
            defaults={
                'status': 'completed',
                'progress_percentage': 100,
                'completed_at': timezone.now() - timedelta(days=30),
                'last_accessed': timezone.now() - timedelta(days=30)
            }
        )
        
        # Create sample sessions
        # Get a tutor (use the first available user with tutor profile or create one)
        tutor = User.objects.filter(role='tutor').first()
        if not tutor:
            tutor, _ = User.objects.get_or_create(
                email='tutor@example.com',
                defaults={
                    'first_name': 'Sarah',
                    'last_name': 'Al-Zahra',
                    'role': 'tutor'
                }
            )
        
        # Upcoming session
        LanguagePartnerSession.objects.get_or_create(
            student=user,
            tutor=tutor,
            session_type='conversation',
            scheduled_at=timezone.now() + timedelta(days=2),
            defaults={
                'status': 'confirmed',
                'duration_minutes': 60,
                'price': 25.00,
                'title': 'Business Conversation Practice',
                'timezone': 'UTC',
                'tutor_notes': 'Focus on business conversation skills'
            }
        )
        
        # Completed session
        LanguagePartnerSession.objects.get_or_create(
            student=user,
            tutor=tutor,
            session_type='tutoring',
            scheduled_at=timezone.now() - timedelta(days=5),
            defaults={
                'status': 'completed',
                'duration_minutes': 90,
                'price': 30.00,
                'title': 'Grammar and Pronunciation',
                'timezone': 'UTC',
                'tutor_notes': 'Covered grammar and pronunciation'
            }
        )
        
        # Create sample courses
        Course.objects.get_or_create(
            title='Arabic for Beginners',
            defaults={
                'description': 'Learn Arabic from scratch with this comprehensive beginner course. Master the basics of Arabic script, pronunciation, and essential vocabulary.',
                'short_description': 'Master the Arabic alphabet, basic vocabulary, and simple conversations',
                'level': 'A1',
                'course_type': 'core',
                'duration_weeks': 12,
                'total_lessons': 24,
                'price': 99.99,
                'rating': 4.8,
                'enrolled_count': 156,
                'status': 'published',
                'is_featured': True,
                'slug': 'arabic-for-beginners'
            }
        )
        
        Course.objects.get_or_create(
            title='Business Arabic Communication',
            defaults={
                'description': 'Professional Arabic for business environments. Learn formal communication, business vocabulary, and cultural etiquette.',
                'short_description': 'Professional Arabic for workplace and business communication',
                'level': 'B1',
                'course_type': 'business',
                'duration_weeks': 8,
                'total_lessons': 16,
                'price': 149.99,
                'rating': 4.9,
                'enrolled_count': 89,
                'status': 'published',
                'is_featured': True,
                'slug': 'business-arabic-communication'
            }
        )
        
        Course.objects.get_or_create(
            title='Arabic Conversation Mastery',
            defaults={
                'description': 'Improve your speaking skills with interactive conversation practice. Build confidence in real-world Arabic conversations.',
                'short_description': 'Interactive conversation practice for fluent Arabic speaking',
                'level': 'B2',
                'course_type': 'conversation',
                'duration_weeks': 6,
                'total_lessons': 18,
                'price': 79.99,
                'rating': 4.7,
                'enrolled_count': 134,
                'status': 'published',
                'is_featured': False,
                'slug': 'arabic-conversation-mastery'
            }
        )

        self.stdout.write(
            self.style.SUCCESS(f'Successfully created sample data for user: {user.email}')
        )