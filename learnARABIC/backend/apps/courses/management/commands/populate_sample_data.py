from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.courses.models import Course, Lesson, LanguagePartnerSession, Booking
from apps.users.models import TutorProfile, UserProgress
from django.utils import timezone
from datetime import timedelta
import random

User = get_user_model()


class Command(BaseCommand):
    help = 'Populate database with sample data for testing'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Starting to populate sample data...'))

        # Create tutors
        self.create_tutors()
        
        # Create courses
        self.create_courses()
        
        # Create sample bookings and sessions
        self.create_sessions()

        self.stdout.write(self.style.SUCCESS('Successfully populated sample data!'))

    def create_tutors(self):
        """Create sample tutors"""
        tutors_data = [
            {
                'first_name': 'Ahmed',
                'last_name': 'Hassan',
                'email': 'ahmed.hassan@example.com',
                'bio': 'Native Arabic speaker with 8 years of teaching experience. Specialized in Modern Standard Arabic and Egyptian dialect.',
                'hourly_rate': 25.00,
                'specializations': ['MSA', 'Egyptian Dialect', 'Conversation']
            },
            {
                'first_name': 'Fatima',
                'last_name': 'Al-Zahra',
                'email': 'fatima.zahra@example.com',
                'bio': 'Certified Arabic teacher with expertise in Gulf Arabic and business communication.',
                'hourly_rate': 30.00,
                'specializations': ['Gulf Dialect', 'Business Arabic', 'Writing']
            },
            {
                'first_name': 'Omar',
                'last_name': 'Mahmoud',
                'email': 'omar.mahmoud@example.com',
                'bio': 'University professor specializing in Classical Arabic and literature.',
                'hourly_rate': 35.00,
                'specializations': ['Classical Arabic', 'Literature', 'Grammar']
            },
        ]

        for tutor_data in tutors_data:
            # Create user
            user, created = User.objects.get_or_create(
                email=tutor_data['email'],
                defaults={
                    'first_name': tutor_data['first_name'],
                    'last_name': tutor_data['last_name'],
                    'username': tutor_data['email'],
                    'role': 'tutor',
                    'is_verified': True
                }
            )
            
            if created:
                user.set_password('password123')
                user.save()
                
                # Create tutor profile
                TutorProfile.objects.create(
                    user=user,
                    bio=tutor_data['bio'],
                    experience_years=random.randint(3, 15),
                    education='Masters in Arabic Language and Literature',
                    specializations=tutor_data['specializations'],
                    status='approved',
                    hourly_rate=tutor_data['hourly_rate'],
                    rating=round(random.uniform(4.2, 5.0), 1),
                    total_reviews=random.randint(15, 150),
                    total_sessions=random.randint(50, 500),
                    total_students=random.randint(20, 100)
                )
                
                self.stdout.write(f'Created tutor: {user.full_name}')

    def create_courses(self):
        """Create sample courses"""
        courses_data = [
            {
                'title': 'Arabic Alphabet & Basic Reading',
                'level': 'A1',
                'course_type': 'core',
                'description': 'Learn to read and write the Arabic alphabet with proper pronunciation.',
                'duration_weeks': 4,
                'total_lessons': 20,
                'price': 99.00,
                'learning_objectives': [
                    'Master all 28 Arabic letters',
                    'Learn proper pronunciation',
                    'Read simple Arabic words',
                    'Write basic Arabic script'
                ]
            },
            {
                'title': 'Conversational Arabic for Beginners',
                'level': 'A2',
                'course_type': 'conversation',
                'description': 'Start speaking Arabic with essential phrases and vocabulary.',
                'duration_weeks': 8,
                'total_lessons': 32,
                'price': 149.00,
                'learning_objectives': [
                    'Basic greetings and introductions',
                    'Essential daily vocabulary',
                    'Simple conversation patterns',
                    'Cultural context understanding'
                ]
            },
            {
                'title': 'Business Arabic Communication',
                'level': 'B2',
                'course_type': 'business',
                'description': 'Professional Arabic for business contexts and formal communication.',
                'duration_weeks': 12,
                'total_lessons': 48,
                'price': 299.00,
                'learning_objectives': [
                    'Business vocabulary',
                    'Formal email writing',
                    'Meeting participation',
                    'Presentation skills'
                ]
            },
            {
                'title': 'Arabic Grammar Fundamentals',
                'level': 'B1',
                'course_type': 'grammar',
                'description': 'Comprehensive grammar course covering essential Arabic grammar rules.',
                'duration_weeks': 10,
                'total_lessons': 40,
                'price': 199.00,
                'learning_objectives': [
                    'Verb conjugations',
                    'Noun cases',
                    'Sentence structure',
                    'Advanced grammar patterns'
                ]
            }
        ]

        for course_data in courses_data:
            course, created = Course.objects.get_or_create(
                title=course_data['title'],
                defaults={
                    'level': course_data['level'],
                    'course_type': course_data['course_type'],
                    'description': course_data['description'],
                    'short_description': course_data['description'][:200],
                    'duration_weeks': course_data['duration_weeks'],
                    'total_lessons': course_data['total_lessons'],
                    'price': course_data['price'],
                    'learning_objectives': course_data['learning_objectives'],
                    'status': 'published',
                    'is_featured': random.choice([True, False]),
                    'enrolled_count': random.randint(50, 500),
                    'rating': round(random.uniform(4.0, 5.0), 1),
                    'review_count': random.randint(10, 100),
                    'slug': course_data['title'].lower().replace(' ', '-').replace('&', 'and')
                }
            )
            
            if created:
                self.stdout.write(f'Created course: {course.title}')
                
                # Create sample lessons for each course
                lesson_types = ['video', 'interactive', 'reading', 'quiz']
                for i in range(1, min(6, course_data['total_lessons'] + 1)):  # Create first 5 lessons
                    Lesson.objects.create(
                        course=course,
                        title=f'Lesson {i}: Introduction to Topic {i}',
                        description=f'This lesson covers fundamental concepts of topic {i}',
                        order=i,
                        lesson_type=random.choice(lesson_types),
                        duration_minutes=random.randint(15, 45),
                        xp_reward=random.randint(10, 25),
                        is_preview=(i == 1),  # First lesson is always preview
                        content=f'Sample content for lesson {i} of {course.title}'
                    )

    def create_sessions(self):
        """Create sample sessions and bookings"""
        tutors = User.objects.filter(role='tutor')
        students = User.objects.filter(role='student')
        
        if not tutors.exists() or not students.exists():
            self.stdout.write('No tutors or students found for creating sessions')
            return
        
        session_types = ['conversation', 'tutoring', 'pronunciation', 'writing', 'business']
        
        # Create some upcoming sessions
        for i in range(5):
            tutor = random.choice(tutors)
            student = random.choice(students)
            
            scheduled_time = timezone.now() + timedelta(days=random.randint(1, 14), hours=random.randint(9, 17))
            
            LanguagePartnerSession.objects.create(
                student=student,
                tutor=tutor,
                session_type=random.choice(session_types),
                title=f'{random.choice(session_types).title()} Session with {tutor.first_name}',
                description=f'Practice {random.choice(session_types)} skills',
                scheduled_at=scheduled_time,
                duration_minutes=60,
                timezone='UTC',
                status=random.choice(['scheduled', 'confirmed']),
                price=tutor.tutor_profile.hourly_rate if hasattr(tutor, 'tutor_profile') else 25.00,
                currency='USD'
            )
        
        # Create some booking requests
        for i in range(3):
            tutor = random.choice(tutors)
            student = random.choice(students)
            
            requested_times = [
                {
                    'date': (timezone.now() + timedelta(days=random.randint(1, 7))).strftime('%Y-%m-%d'),
                    'time': f'{random.randint(9, 17)}:00',
                    'datetime': (timezone.now() + timedelta(days=random.randint(1, 7), hours=random.randint(9, 17))).isoformat()
                }
                for _ in range(3)
            ]
            
            Booking.objects.create(
                student=student,
                tutor=tutor,
                session_type=random.choice(session_types),
                duration_minutes=60,
                requested_times=requested_times,
                student_message=f'Hi {tutor.first_name}, I would like to book a session to improve my Arabic skills.',
                status='pending',
                expires_at=timezone.now() + timedelta(hours=24)
            )
        
        self.stdout.write('Created sample sessions and bookings')