# Create free trial bundle
from django.core.management.base import BaseCommand
from apps.lahja.models import SessionBundle

class Command(BaseCommand):
    help = 'Creates a free trial session bundle'

    def handle(self, *args, **options):
        # Check if free trial already exists
        free_trial = SessionBundle.objects.filter(is_free_trial=True).first()

        if free_trial:
            self.stdout.write(self.style.WARNING('Free trial bundle already exists'))
            return

        # Create free trial bundle
        free_trial = SessionBundle.objects.create(
            name='Free Trial Session',
            bundle_type='trial',
            description='Try your first session completely FREE! Perfect for testing our platform.',
            session_count=1,
            session_duration=60,
            price=0.00,
            currency='USD',
            discount_percentage=100,
            validity_days=30,
            is_active=True,
            is_featured=True,
            is_free_trial=True,
        )

        self.stdout.write(self.style.SUCCESS(f'Successfully created free trial bundle: {free_trial.name}'))
