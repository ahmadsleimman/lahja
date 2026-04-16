"""
Lahja Backend — Clean Settings
"""

import os
from pathlib import Path
from datetime import timedelta
from dotenv import load_dotenv

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# Load .env file from backend root
load_dotenv(BASE_DIR / '.env')

# SECURITY WARNING: keep the secret key used in production secret!
SECRET_KEY = os.environ.get('SECRET_KEY', 'django-insecure-change-this-in-production-12345')

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = True

ALLOWED_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0']

# Application definition
DJANGO_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
]

THIRD_PARTY_APPS = [
    'rest_framework',
    'rest_framework_simplejwt',
    'rest_framework_simplejwt.token_blacklist',
    'corsheaders',
]

LOCAL_APPS = [
    'apps.users',
    'apps.authentication',
    'apps.courses',
    'apps.tutoring',
    'apps.subscriptions',
    'apps.ai_features',
    'apps.lahja',
]

INSTALLED_APPS = DJANGO_APPS + THIRD_PARTY_APPS + LOCAL_APPS

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
    # Temporarily commented out custom middleware that might be causing issues
    # 'apps.common.middleware.CORSMiddleware',
    # 'apps.common.middleware.APISecurityMiddleware',
    # 'apps.common.middleware.RateLimitMiddleware',
    # 'utils.booking_security.BookingSecurityMiddleware',  # New booking security
    # 'utils.booking_security.BookingRateLimitMiddleware', # Booking rate limiting
    # 'apps.common.middleware.SubscriptionEnforcementMiddleware',
    # 'apps.common.middleware.UserActivityTrackingMiddleware',
    # 'apps.common.middleware.AIUsageTrackingMiddleware',
    # 'apps.common.middleware.PerformanceMonitoringMiddleware',
]

ROOT_URLCONF = 'learnarabic.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / 'templates'],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'learnarabic.wsgi.application'

# Database - Using SQLite for development, can switch to PostgreSQL later
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# Custom User Model
AUTH_USER_MODEL = 'users.User'
AUTHENTICATION_BACKENDS = [
    'apps.users.auth_backends.EmailOrUsernameModelBackend',
]

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]

# Internationalization
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

# Static files (CSS, JavaScript, Images)
STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
STATICFILES_DIRS = [BASE_DIR / 'static']

# Media files
MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

# Default primary key field type
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# REST Framework configuration
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
        'rest_framework.authentication.SessionAuthentication',
    ],
    # Secure default: require authentication on every endpoint unless explicitly
    # overridden with @permission_classes([AllowAny]) on public endpoints.
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_RENDERER_CLASSES': [
        'rest_framework.renderers.JSONRenderer',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
}

# JWT Configuration
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
}

# CORS settings
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
]
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOW_ALL_ORIGINS = False  # Set to True only for development
CORS_ALLOWED_HEADERS = [
    'accept',
    'accept-encoding',
    'authorization',
    'content-type',
    'dnt',
    'origin',
    'user-agent',
    'x-csrftoken',
    'x-requested-with',
]

# API Documentation (Spectacular)
SPECTACULAR_SETTINGS = {
    'TITLE': 'LearnArabic.AI API',
    'DESCRIPTION': 'Comprehensive API for the AI-powered Arabic learning platform',
    'VERSION': '1.0.0',
    'SERVE_INCLUDE_SCHEMA': False,
    'SCHEMA_PATH_PREFIX': '/api/',
}

# AI Configuration
OPENAI_API_KEY = os.environ.get('OPENAI_API_KEY', '')
OPENAI_ORGANIZATION = os.environ.get('OPENAI_ORGANIZATION', '')
ANTHROPIC_API_KEY = os.environ.get('ANTHROPIC_API_KEY', '')

# Payment Configuration
STRIPE_PUBLISHABLE_KEY = os.environ.get('STRIPE_PUBLISHABLE_KEY', '')
STRIPE_SECRET_KEY = os.environ.get('STRIPE_SECRET_KEY', '')
STRIPE_WEBHOOK_SECRET = os.environ.get('STRIPE_WEBHOOK_SECRET', '')

# PayPal Configuration
PAYPAL_CLIENT_ID = os.environ.get('PAYPAL_CLIENT_ID', '')
PAYPAL_CLIENT_SECRET = os.environ.get('PAYPAL_CLIENT_SECRET', '')
PAYPAL_MODE = os.environ.get('PAYPAL_MODE', 'sandbox')  # 'sandbox' or 'live'

# AWS Configuration for S3 Storage
AWS_ACCESS_KEY_ID = os.environ.get('AWS_ACCESS_KEY_ID', '')
AWS_SECRET_ACCESS_KEY = os.environ.get('AWS_SECRET_ACCESS_KEY', '')
AWS_STORAGE_BUCKET_NAME = os.environ.get('AWS_STORAGE_BUCKET_NAME', 'learnarabic-ai')
AWS_S3_REGION_NAME = os.environ.get('AWS_S3_REGION_NAME', 'us-east-1')
AWS_S3_CUSTOM_DOMAIN = f'{AWS_STORAGE_BUCKET_NAME}.s3.amazonaws.com'
AWS_DEFAULT_ACL = 'public-read'
AWS_S3_OBJECT_PARAMETERS = {
    'CacheControl': 'max-age=86400',
}

# Cache Configuration (use local memory cache for development)
CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.locmem.LocMemCache',
        'LOCATION': 'learnarabic-cache',
    }
}

# Redis Configuration (for production)
REDIS_URL = os.environ.get('REDIS_URL', 'redis://localhost:6379/0')

# Celery Configuration for Background Tasks
CELERY_BROKER_URL = REDIS_URL
CELERY_RESULT_BACKEND = REDIS_URL
CELERY_ACCEPT_CONTENT = ['json']
CELERY_TASK_SERIALIZER = 'json'
CELERY_RESULT_SERIALIZER = 'json'
CELERY_TIMEZONE = TIME_ZONE
CELERY_BEAT_SCHEDULE = {
    'daily-streak-check': {
        'task': 'apps.users.tasks.update_user_streaks',
        'schedule': 86400.0,  # Run daily
    },
    'ai-usage-analytics': {
        'task': 'apps.ai_features.tasks.process_ai_analytics',
        'schedule': 300.0,  # Run every 5 minutes for AI interview reminders
    },
    # Daily linguistic analysis — fans out one analyze_student_progress task per student.
    # Runs once every 24 h so the AI analysis report in each student's profile stays fresh.
    'daily-student-analysis': {
        'task': 'apps.ai_features.tasks.run_daily_student_analysis',
        'schedule': 86400.0,  # Every 24 hours
    },
    # Nightly: pre-bake answers to the top ~40 common questions per dialect×level.
    # Result: 30-40% of chat messages served from cache → zero LLM cost.
    'precompute-common-responses': {
        'task': 'apps.ai_features.tasks.precompute_common_responses',
        'schedule': 86400.0,  # 02:00 UTC daily
    },
    # Weekly Sunday midnight: generate a full week of DailyChallenges.
    # One batch Haiku call per dialect×level = cheap; zero real-time cost all week.
    'generate-weekly-challenges': {
        'task': 'apps.ai_features.tasks.generate_weekly_challenges',
        'schedule': 604800.0,  # Every 7 days
    },
    # Weekly: generate a personalised 7-day learning sprint per student
    # (chained from analyze_student_progress, this Beat entry is a safety fallback).
    'generate-weekly-sprints': {
        'task': 'apps.ai_features.tasks.run_daily_student_analysis',  # re-triggers chain
        'schedule': 604800.0,  # Every 7 days (separate from daily analysis)
    },
}

# ── AI Cost Tuning ────────────────────────────────────────────────────────────
# Max Haiku calls per user per day before throttling to shorter responses
AI_DAILY_HAIKU_BUDGET = 40
# Chat turn threshold before routing to Smart (GPT-4o-mini) tier
AI_SMART_CALL_THRESHOLD = 8

# Email Configuration
EMAIL_BACKEND = os.environ.get('EMAIL_BACKEND', 'django.core.mail.backends.console.EmailBackend')
EMAIL_HOST = os.environ.get('EMAIL_HOST', '')
EMAIL_PORT = int(os.environ.get('EMAIL_PORT', '587'))
EMAIL_USE_TLS = os.environ.get('EMAIL_USE_TLS', 'True').lower() == 'true'
EMAIL_HOST_USER = os.environ.get('EMAIL_HOST_USER', '')
EMAIL_HOST_PASSWORD = os.environ.get('EMAIL_HOST_PASSWORD', '')
DEFAULT_FROM_EMAIL = os.environ.get('DEFAULT_FROM_EMAIL', 'LearnArabic.AI <noreply@learnarabic.ai>')

# Logging Configuration
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'verbose': {
            'format': '{levelname} {asctime} {module} {process:d} {thread:d} {message}',
            'style': '{',
        },
        'simple': {
            'format': '{levelname} {message}',
            'style': '{',
        },
    },
    'handlers': {
        'file': {
            'level': 'INFO',
            'class': 'logging.FileHandler',
            'filename': BASE_DIR / 'logs' / 'django.log',
            'formatter': 'verbose',
        },
        'console': {
            'level': 'INFO',
            'class': 'logging.StreamHandler',
            'formatter': 'simple',
        },
    },
    'root': {
        'handlers': ['console', 'file'],
        'level': 'INFO',
    },
    'loggers': {
        'django': {
            'handlers': ['console', 'file'],
            'level': 'INFO',
            'propagate': False,
        },
        'apps.ai_features': {
            'handlers': ['console', 'file'],
            'level': 'INFO',
            'propagate': False,
        },
    },
}

# Security Settings
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = 'DENY'

# Rate Limiting
RATELIMIT_ENABLE = True
RATELIMIT_USE_CACHE = 'default'

# Session Configuration
SESSION_ENGINE = 'django.contrib.sessions.backends.cache'
SESSION_CACHE_ALIAS = 'default'
SESSION_COOKIE_AGE = 86400  # 24 hours
SESSION_COOKIE_SECURE = not DEBUG
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = 'Lax'

# Cultural and Language Settings
LANGUAGES = [
    ('en', 'English'),
    ('ar', 'Arabic'),
]

USE_I18N = True
USE_L10N = True
LOCALE_PATHS = [
    BASE_DIR / 'locale',
]

# Arabic-specific settings
ARABIC_SUPPORT = True
RTL_SUPPORT = True

# Gamification Settings
XP_REWARDS = {
    'lesson_complete': 50,
    'quiz_perfect': 100,
    'daily_login': 10,
    'streak_milestone': 200,
    'ai_interaction': 15,
    'tutoring_session': 300,
}

# AI Model Configuration
AI_MODELS = {
    'chat': 'gpt-4',
    'pronunciation': 'whisper-1',
    'grammar': 'gpt-3.5-turbo',
    'translation': 'gpt-4',
    'personalization': 'gpt-3.5-turbo',
}

# Subscription Plans Configuration
SUBSCRIPTION_PLANS = {
    'free': {
        'ai_chat_limit': 5,
        'pronunciation_limit': 5,
        'grammar_corrections': 10,
        'tutoring_credits': 0,
        'price': 0,
    },
    'premium': {
        'ai_chat_limit': -1,  # Unlimited
        'pronunciation_limit': -1,
        'grammar_corrections': -1,
        'tutoring_credits': 0,
        'price': 19,
    },
    'pro': {
        'ai_chat_limit': -1,
        'pronunciation_limit': -1,
        'grammar_corrections': -1,
        'tutoring_credits': 2,
        'price': 39,
    },
}

# Create directories if they don't exist
os.makedirs(BASE_DIR / 'static', exist_ok=True)
os.makedirs(BASE_DIR / 'media', exist_ok=True)
os.makedirs(BASE_DIR / 'logs', exist_ok=True)