"""
Django management command to create sample courses for LearnArabic.AI
"""

from django.core.management.base import BaseCommand
from django.utils.text import slugify
from apps.courses.models import Course, Lesson
import uuid


class Command(BaseCommand):
    help = 'Create sample courses for testing and development'

    def add_arguments(self, parser):
        parser.add_argument(
            '--delete-existing',
            action='store_true',
            help='Delete existing courses before creating new ones',
        )

    def handle(self, *args, **options):
        if options['delete_existing']:
            self.stdout.write('Deleting existing courses...')
            Course.objects.all().delete()
            Lesson.objects.all().delete()

        self.stdout.write('Creating sample courses...')

        # Course 1: Beginner Arabic
        course1 = Course.objects.create(
            title="Complete Arabic for Beginners",
            slug=slugify("Complete Arabic for Beginners"),
            description="Start your Arabic journey with this comprehensive beginner course. Learn the Arabic alphabet, basic vocabulary, essential phrases, and fundamental grammar rules.",
            short_description="Perfect for absolute beginners wanting to learn Arabic from scratch.",
            level="A1",
            course_type="core",
            duration_weeks=12,
            total_lessons=24,
            price=99.00,
            currency="USD",
            is_free=False,
            status="published",
            is_featured=True,
            learning_objectives=[
                "Master the Arabic alphabet (28 letters)",
                "Learn 300+ essential vocabulary words",
                "Form basic sentences and questions",
                "Introduce yourself and have simple conversations",
                "Understand basic Arabic grammar rules"
            ],
            prerequisites=[
                "No prior Arabic knowledge required",
                "Dedication to practice 15-20 minutes daily"
            ]
        )

        # Add lessons for Course 1
        lesson_titles_1 = [
            "Introduction to Arabic Script",
            "Arabic Alphabet: Letters 1-7",
            "Arabic Alphabet: Letters 8-14", 
            "Arabic Alphabet: Letters 15-21",
            "Arabic Alphabet: Letters 22-28",
            "Letter Connections and Word Formation",
            "Basic Greetings and Introductions",
            "Numbers 1-20",
            "Family Members Vocabulary",
            "Days of the Week and Months",
            "Basic Pronouns (I, You, He, She)",
            "Simple Present Tense Verbs",
            "Asking Questions (What, Where, When)",
            "Food and Drinks Vocabulary",
            "Colors and Descriptions",
            "Body Parts and Health",
            "Shopping and Money",
            "Transportation Vocabulary",
            "Weather and Seasons",
            "Basic Conversation Practice",
            "Reading Simple Texts",
            "Writing Practice",
            "Grammar Review",
            "Final Assessment and Certificate"
        ]

        for i, title in enumerate(lesson_titles_1, 1):
            Lesson.objects.create(
                course=course1,
                title=title,
                description=f"Lesson {i}: {title} - Comprehensive learning module",
                order=i,
                lesson_type="video" if i % 4 != 0 else "quiz",
                duration_minutes=25 if i % 4 != 0 else 15,
                xp_reward=15 if i % 4 != 0 else 25,
                is_preview=i <= 2,
                is_required=True
            )

        # Course 2: Business Arabic
        course2 = Course.objects.create(
            title="Business Arabic Essentials",
            slug=slugify("Business Arabic Essentials"),
            description="Master professional Arabic for business contexts. Learn formal vocabulary, business etiquette, email writing, and presentation skills in Arabic.",
            short_description="Essential Arabic skills for professional and business environments.",
            level="B1",
            course_type="business",
            duration_weeks=8,
            total_lessons=16,
            price=149.00,
            currency="USD",
            is_free=False,
            status="published",
            is_featured=True,
            learning_objectives=[
                "Conduct business meetings in Arabic",
                "Write professional emails and documents",
                "Negotiate and close deals",
                "Give presentations in Arabic",
                "Understand business culture and etiquette"
            ],
            prerequisites=[
                "Intermediate Arabic level (B1)",
                "Basic understanding of business concepts"
            ]
        )

        # Add lessons for Course 2
        lesson_titles_2 = [
            "Business Vocabulary and Terminology",
            "Professional Introductions and Networking",
            "Email Writing in Arabic",
            "Phone Conversations and Appointments",
            "Meeting Participation and Leadership",
            "Presentation Skills in Arabic",
            "Negotiation Techniques",
            "Financial and Banking Arabic",
            "Marketing and Sales Vocabulary",
            "Legal and Contract Terms",
            "Business Culture and Etiquette",
            "Report Writing",
            "Customer Service Arabic",
            "Project Management Terms",
            "Business Correspondence",
            "Final Business Simulation"
        ]

        for i, title in enumerate(lesson_titles_2, 1):
            Lesson.objects.create(
                course=course2,
                title=title,
                description=f"Business Module {i}: {title}",
                order=i,
                lesson_type="interactive" if i % 3 == 0 else "video",
                duration_minutes=30,
                xp_reward=20,
                is_preview=i == 1,
                is_required=True
            )

        # Course 3: Conversation Practice
        course3 = Course.objects.create(
            title="Arabic Conversation Mastery",
            slug=slugify("Arabic Conversation Mastery"),
            description="Improve your spoken Arabic through guided conversation practice, real-life scenarios, and interactive speaking exercises.",
            short_description="Focus on speaking and conversation skills for daily communication.",
            level="A2",
            course_type="conversation",
            duration_weeks=6,
            total_lessons=18,
            price=79.00,
            currency="USD",
            is_free=False,
            status="published",
            is_featured=False,
            learning_objectives=[
                "Engage in everyday conversations",
                "Express opinions and preferences",
                "Describe experiences and events",
                "Ask for help and directions",
                "Discuss hobbies and interests"
            ],
            prerequisites=[
                "Elementary Arabic level (A2)",
                "Basic vocabulary knowledge"
            ]
        )

        # Add lessons for Course 3
        lesson_titles_3 = [
            "Daily Routine Conversations",
            "Shopping and Bargaining",
            "At the Restaurant",
            "Asking for Directions",
            "Talking About Hobbies",
            "Expressing Opinions",
            "Describing People and Places",
            "Making Plans and Invitations",
            "At the Doctor's Office",
            "Travel and Tourism",
            "Discussing Current Events",
            "Cultural Topics",
            "Problem Solving Conversations",
            "Phone Conversations",
            "Social Media and Technology",
            "Environmental Topics",
            "Career and Education",
            "Final Conversation Assessment"
        ]

        for i, title in enumerate(lesson_titles_3, 1):
            Lesson.objects.create(
                course=course3,
                title=title,
                description=f"Conversation Practice {i}: {title}",
                order=i,
                lesson_type="interactive",
                duration_minutes=20,
                xp_reward=12,
                is_preview=i == 1,
                is_required=True
            )

        # Course 4: Arabic Grammar Deep Dive
        course4 = Course.objects.create(
            title="Arabic Grammar Fundamentals",
            slug=slugify("Arabic Grammar Fundamentals"),
            description="Master Arabic grammar with systematic explanations, examples, and practice exercises. Perfect for students who want to understand the structure of Arabic.",
            short_description="Comprehensive guide to Arabic grammar rules and structures.",
            level="B1",
            course_type="grammar",
            duration_weeks=10,
            total_lessons=20,
            price=119.00,
            currency="USD",
            is_free=False,
            status="published",
            is_featured=False,
            learning_objectives=[
                "Understand Arabic sentence structure",
                "Master verb conjugations",
                "Learn noun and adjective patterns",
                "Use correct grammar in writing and speaking",
                "Analyze complex Arabic texts"
            ],
            prerequisites=[
                "Basic Arabic knowledge",
                "Familiarity with Arabic script"
            ]
        )

        # Course 5: Free Introduction Course
        course5 = Course.objects.create(
            title="Arabic Basics - Free Introduction",
            slug=slugify("Arabic Basics Free Introduction"),
            description="Get started with Arabic for free! Learn basic greetings, numbers, and essential phrases to begin your Arabic learning journey.",
            short_description="Free introductory course to Arabic language and culture.",
            level="A1",
            course_type="core",
            duration_weeks=2,
            total_lessons=8,
            price=0.00,
            currency="USD",
            is_free=True,
            status="published",
            is_featured=True,
            learning_objectives=[
                "Learn basic Arabic greetings",
                "Count from 1 to 10",
                "Introduce yourself in Arabic",
                "Understand Arabic culture basics"
            ],
            prerequisites=[
                "No requirements - completely free!"
            ]
        )

        # Add lessons for Course 5
        lesson_titles_5 = [
            "Welcome to Arabic",
            "Basic Greetings and Politeness",
            "Numbers 1-10",
            "Self Introduction",
            "Family Members",
            "Basic Questions and Answers",
            "Arabic Culture Introduction",
            "Your First Arabic Conversation"
        ]

        for i, title in enumerate(lesson_titles_5, 1):
            Lesson.objects.create(
                course=course5,
                title=title,
                description=f"Free Lesson {i}: {title}",
                order=i,
                lesson_type="video" if i % 2 == 1 else "interactive",
                duration_minutes=15,
                xp_reward=10,
                is_preview=True,  # All lessons are free/preview
                is_required=True
            )

        # Update course stats
        for course in [course1, course2, course3, course4, course5]:
            course.total_lessons = course.lessons.count()
            course.enrolled_count = 0  # Will be updated as users enroll
            course.rating = 4.5  # Default rating
            course.review_count = 0
            course.save()

        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully created {Course.objects.count()} courses '
                f'with {Lesson.objects.count()} total lessons!'
            )
        )

        self.stdout.write('\nCourse Summary:')
        for course in Course.objects.all():
            self.stdout.write(
                f'• {course.title} ({course.level}) - '
                f'{course.lessons.count()} lessons - '
                f'${course.price} - {"FREE" if course.is_free else "PAID"}'
            )