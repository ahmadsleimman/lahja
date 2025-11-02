from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from apps.subscriptions.models import SubscriptionPlan, UserSubscription, BundleChatRoom
from apps.users.models import User


class Command(BaseCommand):
    help = 'Create sample subscription data for testing'

    def handle(self, *args, **options):
        # Create subscription plans
        plans_data = [
            {
                'name': 'Free Plan',
                'plan_type': 'free',
                'price': 0.00,
                'duration_days': 365,
                'description': 'Free access to basic lessons',
                'features': ['Basic lessons', 'Limited AI interactions'],
                'max_chat_participants': 20,
                'chat_features': {'voice': False, 'files': False, 'video': False}
            },
            {
                'name': 'Basic Bundle',
                'plan_type': 'basic',
                'price': 19.99,
                'duration_days': 30,
                'description': 'Perfect for beginners',
                'features': ['All basic lessons', 'AI tutor access', 'Progress tracking'],
                'max_chat_participants': 30,
                'chat_features': {'voice': True, 'files': True, 'video': False}
            },
            {
                'name': 'Premium Bundle',
                'plan_type': 'premium',
                'price': 39.99,
                'duration_days': 30,
                'description': 'Complete learning experience',
                'features': ['All lessons', 'Unlimited AI', 'Live tutoring', 'Certificates'],
                'max_chat_participants': 50,
                'chat_features': {'voice': True, 'files': True, 'video': True}
            },
            {
                'name': 'Pro Bundle',
                'plan_type': 'pro',
                'price': 59.99,
                'duration_days': 30,
                'description': 'Professional Arabic learning',
                'features': ['Everything in Premium', 'Priority support', 'Business Arabic'],
                'max_chat_participants': 100,
                'chat_features': {'voice': True, 'files': True, 'video': True}
            }
        ]

        created_plans = []
        for plan_data in plans_data:
            plan, created = SubscriptionPlan.objects.get_or_create(
                plan_type=plan_data['plan_type'],
                defaults=plan_data
            )
            if created:
                self.stdout.write(f'Created plan: {plan.name}')
            else:
                self.stdout.write(f'Plan already exists: {plan.name}')
            created_plans.append(plan)

        # Create chat rooms for each plan
        for plan in created_plans:
            chat_room, created = BundleChatRoom.objects.get_or_create(
                plan=plan,
                defaults={
                    'name': f'{plan.name} Community',
                    'description': f'Chat with other {plan.name} subscribers',
                    'max_participants': plan.max_chat_participants,
                    'allow_voice_messages': plan.chat_features.get('voice', False),
                    'allow_file_sharing': plan.chat_features.get('files', False),
                    'allow_video_calls': plan.chat_features.get('video', False),
                }
            )
            if created:
                self.stdout.write(f'Created chat room: {chat_room.name}')

        # Create a test user subscription (if test user exists)
        try:
            test_user = User.objects.filter(email__icontains='test').first()
            if test_user:
                premium_plan = SubscriptionPlan.objects.get(plan_type='premium')
                subscription, created = UserSubscription.objects.get_or_create(
                    user=test_user,
                    defaults={
                        'plan': premium_plan,
                        'status': 'active',
                        'end_date': timezone.now() + timedelta(days=30),
                    }
                )
                if created:
                    self.stdout.write(f'Created subscription for {test_user.email}')
        except (User.DoesNotExist, SubscriptionPlan.DoesNotExist):
            self.stdout.write('No test user found or premium plan missing')

        self.stdout.write(
            self.style.SUCCESS('Successfully created subscription data!')
        )