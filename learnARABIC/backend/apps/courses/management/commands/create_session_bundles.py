"""
Create initial session bundles for the tutoring system
"""

from django.core.management.base import BaseCommand
from apps.courses.models import SessionBundle


class Command(BaseCommand):
    help = 'Create initial session bundles'

    def handle(self, *args, **options):
        # Check if bundles already exist
        if SessionBundle.objects.exists():
            self.stdout.write(
                self.style.WARNING('Session bundles already exist. Skipping creation.')
            )
            return

        # Create session bundles
        bundles = [
            {
                'name': 'Single Session',
                'bundle_type': 'single',
                'description': 'Perfect for trying out Arabic tutoring or occasional practice',
                'session_count': 1,
                'price': 25.00,
                'discount_percentage': 0,
                'validity_days': 30,
            },
            {
                'name': 'Trial Package',
                'bundle_type': 'trial',
                'description': 'Great for getting started with regular Arabic learning',
                'session_count': 3,
                'price': 65.00,
                'discount_percentage': 13.33,  # Save ~$10 vs single sessions
                'validity_days': 45,
            },
            {
                'name': 'Starter Package',
                'bundle_type': 'starter',
                'description': 'Popular choice for consistent weekly practice',
                'session_count': 5,
                'price': 100.00,
                'discount_percentage': 20,  # Save $25 vs single sessions
                'validity_days': 60,
            },
            {
                'name': 'Standard Package',
                'bundle_type': 'standard',
                'description': 'Best value for serious learners - 2-3 sessions per week',
                'session_count': 10,
                'price': 180.00,
                'discount_percentage': 28,  # Save $70 vs single sessions
                'validity_days': 90,
                'is_featured': True,
            },
            {
                'name': 'Premium Package',
                'bundle_type': 'premium',
                'description': 'Intensive learning with maximum flexibility and savings',
                'session_count': 20,
                'price': 320.00,
                'discount_percentage': 36,  # Save $180 vs single sessions
                'validity_days': 120,
            },
        ]

        created_count = 0
        for bundle_data in bundles:
            bundle, created = SessionBundle.objects.get_or_create(
                bundle_type=bundle_data['bundle_type'],
                defaults=bundle_data
            )
            if created:
                created_count += 1
                self.stdout.write(f"Created bundle: {bundle.name}")

        if created_count > 0:
            self.stdout.write(
                self.style.SUCCESS(f'Successfully created {created_count} session bundles')
            )
        else:
            self.stdout.write(
                self.style.WARNING('All session bundles already exist')
            )