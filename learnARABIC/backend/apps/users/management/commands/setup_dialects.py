"""
Management command to set up dialect preferences for existing users
"""

from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.users.extended_models import StudentProfile, DialectLearningProgress

User = get_user_model()

class Command(BaseCommand):
    help = 'Setup dialect preferences and progress tracking for users'

    def add_arguments(self, parser):
        parser.add_argument(
            '--user-id',
            type=int,
            help='Specific user ID to setup dialect preferences for'
        )
        parser.add_argument(
            '--default-dialect',
            type=str,
            default='msa',
            choices=[choice[0] for choice in StudentProfile.DIALECT_CHOICES],
            help='Default dialect to assign to users without preferences'
        )

    def handle(self, *args, **options):
        user_id = options.get('user_id')
        default_dialect = options.get('default_dialect')
        
        self.stdout.write(
            self.style.SUCCESS('🌟 Setting up Arabic dialect preferences...\n')
        )

        # Get users to process
        if user_id:
            users = User.objects.filter(id=user_id)
            if not users.exists():
                self.stdout.write(
                    self.style.ERROR(f'User with ID {user_id} not found')
                )
                return
        else:
            users = User.objects.filter(role='student')

        processed_count = 0
        created_profiles = 0
        created_progress = 0

        for user in users:
            # Create or update student profile with dialect preferences
            profile, created = StudentProfile.objects.get_or_create(
                user=user,
                defaults={
                    'preferred_dialect': default_dialect,
                    'secondary_dialects': [],
                    'dialect_exposure_level': 'beginner',
                    'learning_goals': ['conversational'],
                    'primary_motivation': 'hobby',
                    'daily_study_target': 30,
                    'learning_pace': 'medium'
                }
            )
            
            if created:
                created_profiles += 1
                self.stdout.write(f'   ✅ Created profile for {user.full_name}')
                
                # Create initial progress tracking for the preferred dialect
                progress, progress_created = DialectLearningProgress.objects.get_or_create(
                    user=user,
                    dialect=default_dialect,
                    defaults={
                        'overall_level': 'A1',
                        'completion_percentage': 0.0,
                        'vocabulary_score': 0,
                        'total_study_hours': 0.0,
                        'lessons_completed': 0,
                        'target_level': 'B1'
                    }
                )
                
                if progress_created:
                    created_progress += 1
                    self.stdout.write(f'   📊 Created progress tracking for {default_dialect}')
            else:
                # Update existing profile if it doesn't have a preferred dialect
                if not profile.preferred_dialect:
                    profile.preferred_dialect = default_dialect
                    profile.save()
                    self.stdout.write(f'   🔄 Updated dialect preference for {user.full_name}')

            processed_count += 1

        # Summary
        self.stdout.write(
            self.style.SUCCESS(f'\n📋 Summary:')
        )
        self.stdout.write(f'   • Processed {processed_count} users')
        self.stdout.write(f'   • Created {created_profiles} new profiles')
        self.stdout.write(f'   • Created {created_progress} progress records')
        
        # Display available dialects
        self.stdout.write(
            self.style.SUCCESS(f'\n🌍 Available Arabic Dialects:')
        )
        for code, name in StudentProfile.DIALECT_CHOICES:
            self.stdout.write(f'   • {code}: {name}')
            
        self.stdout.write(
            self.style.SUCCESS('\n✨ Dialect setup completed successfully!')
        )