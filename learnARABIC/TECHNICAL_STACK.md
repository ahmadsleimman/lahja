# LAHJA — Technical Stack Document
## Full Backend & Frontend Technical Reference
### Version 1.0 | April 2026

---

## TABLE OF CONTENTS

1. [System Overview](#1-system-overview)
2. [Backend Stack](#2-backend-stack)
3. [Frontend Stack](#3-frontend-stack)
4. [AI & Intelligence Layer](#4-ai--intelligence-layer)
5. [Background Tasks & Scheduling](#5-background-tasks--scheduling)
6. [Authentication & Security](#6-authentication--security)
7. [Payments Layer](#7-payments-layer)
8. [Database](#8-database)
9. [API Design](#9-api-design)
10. [Project Structure Deep Dive](#10-project-structure-deep-dive)
11. [Environment & DevOps](#11-environment--devops)

---

## 1. SYSTEM OVERVIEW

**Lahja (لهجة)** is a full-stack web platform for Arabic dialect learning. It connects students with Language Partners (LPs) for live 1-on-1 sessions and provides AI-powered dialect coaching.

### High-Level Architecture

```
┌──────────────────────────────────────────────────────────┐
│                     FRONTEND (React 18)                  │
│         TypeScript · Redux Toolkit · Tailwind CSS        │
└────────────────────────┬─────────────────────────────────┘
                         │ HTTP/REST (Axios) + Socket.io
                         ▼
┌──────────────────────────────────────────────────────────┐
│               BACKEND (Django 4.2 + DRF)                 │
│         REST API · JWT Auth · Celery Tasks               │
└──────┬─────────────────┬───────────────────┬─────────────┘
       │                 │                   │
       ▼                 ▼                   ▼
  ┌─────────┐      ┌──────────┐       ┌────────────┐
  │ SQLite  │      │  Redis   │       │  AI APIs   │
  │ (dev)   │      │  Cache + │       │ Anthropic  │
  │ Postgres│      │  Celery  │       │ OpenAI     │
  │ (prod)  │      │  Broker  │       └────────────┘
  └─────────┘      └──────────┘
```

---

## 2. BACKEND STACK

### 2.1 Core Framework

| Technology | Version | Purpose |
|---|---|---|
| **Python** | 3.11+ | Runtime language |
| **Django** | 4.2.7 | Core web framework, ORM, Admin panel |
| **Django REST Framework (DRF)** | 3.14.0 | REST API layer, serializers, viewsets |
| **Gunicorn** | 21.2.0 | WSGI HTTP server for production |

### 2.2 Django Project Layout

```
backend/
├── manage.py                  Django management entrypoint
├── requirements.txt           Python dependencies
├── db.sqlite3                 SQLite dev database
├── learnarabic/               Django project config
│   ├── settings.py            All settings (DB, Auth, REST, AI budgets)
│   ├── urls.py                Root URL routing
│   ├── celery.py              Celery app initialization
│   ├── asgi.py                ASGI entrypoint (async support)
│   └── wsgi.py                WSGI entrypoint (classic sync)
├── apps/                      All Django apps live here
│   ├── users/                 Custom User model + Notifications
│   ├── authentication/        Register, Login, JWT refresh endpoints
│   ├── tutoring/              Dialects, Bundles, Sessions, LP Profiles (CORE)
│   ├── subscriptions/         Subscription plans, Credit economy, Chat rooms
│   ├── ai_features/           AI chat, AI sessions, Feedback, Analytics (CORE)
│   ├── courses/               Courses catalogue, AI-generated courses
│   ├── progress/              LearningPath, SkillAssessment (models only)
│   ├── lahja/                 Legacy models: SessionBundle, PurchasedBundle
│   └── common/                SiteContent CMS, shared admin config
├── utils/                     Shared utility modules
│   ├── ai_services.py         Low-level AI provider wrappers
│   ├── api_responses.py       Standardised API response helpers
│   ├── booking_service.py     Booking creation / validation logic
│   ├── booking_security.py    Booking fraud prevention middleware
│   ├── daily_ai_service.py    Daily AI loop utilities
│   ├── matching_service.py    LP–Student matching algorithm
│   ├── database_optimization.py  Query optimisation helpers
│   ├── middleware.py          Shared middleware utilities
│   ├── monitoring.py          Platform monitoring utilities
│   └── security.py            Security helper utilities
├── templates/
│   └── emails/                Django email HTML templates
├── media/
│   ├── avatars/               User profile photo uploads
│   └── lp_cvs/               LP CV file uploads
└── logs/                      Application log files
```

### 2.3 Installed Django Apps

**Django Built-ins:**
- `django.contrib.admin` — Admin panel
- `django.contrib.auth` — Auth framework base
- `django.contrib.contenttypes`, `sessions`, `messages`, `staticfiles`

**Third-Party:**
- `rest_framework` — DRF API engine
- `rest_framework_simplejwt` — JWT token auth
- `rest_framework_simplejwt.token_blacklist` — Logout / token revocation
- `corsheaders` — CORS header management

**Local Apps:**
- `apps.users`, `apps.authentication`, `apps.courses`, `apps.tutoring`
- `apps.subscriptions`, `apps.ai_features`, `apps.lahja`

### 2.4 Middleware Stack (in order)

```python
'corsheaders.middleware.CorsMiddleware'            # CORS — must be first
'django.middleware.security.SecurityMiddleware'
'django.contrib.sessions.middleware.SessionMiddleware'
'django.middleware.common.CommonMiddleware'
'django.middleware.csrf.CsrfViewMiddleware'
'django.contrib.auth.middleware.AuthenticationMiddleware'
'django.contrib.messages.middleware.MessageMiddleware'
'django.middleware.clickjacking.XFrameOptionsMiddleware'
```

Additional middleware modules exist in `apps/common/middleware.py` and `utils/` covering:
- Rate limiting
- Subscription enforcement
- User activity tracking
- AI usage tracking
- Performance monitoring
- Booking security / rate limiting

### 2.5 Key Python Packages

```
# Web Framework
Django==4.2.7
djangorestframework==3.14.0
django-cors-headers==4.3.1
django-environ==0.11.2
django-extensions==3.2.3

# Database
psycopg2-binary==2.9.9      # PostgreSQL driver (production)
redis==5.0.0                 # Redis client
django-redis==5.4.0          # Django cache backend using Redis

# Auth & Security
djangorestframework-simplejwt==5.3.0
django-allauth==0.57.0
cryptography==41.0.7

# API Docs
drf-spectacular==0.26.5      # OpenAPI 3.0 schema generation

# File & Storage
Pillow==10.1.0               # Image processing (avatars)
django-storages==1.14.2      # S3/cloud storage abstraction
boto3==1.29.7                # AWS S3 SDK

# Payments
stripe==7.6.0
paypal-rest-sdk==1.13.3

# AI
anthropic>=0.40.0            # Anthropic Claude SDK
openai==1.3.5                # OpenAI GPT SDK

# Async / Task Queue
celery==5.3.4
django-celery-beat==2.5.0    # Database-backed periodic tasks

# Utilities
python-decouple==3.8         # .env config management
requests==2.31.0             # HTTP client

# Production
gunicorn==21.2.0             # WSGI server

# Development
django-debug-toolbar==4.2.0  # SQL/cache query inspector
```

### 2.6 REST Framework Configuration

```python
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
        'rest_framework.authentication.SessionAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',  # Secure by default
    ],
    'DEFAULT_RENDERER_CLASSES': [
        'rest_framework.renderers.JSONRenderer',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
}
```

---

## 3. FRONTEND STACK

### 3.1 Core Framework

| Technology | Version | Purpose |
|---|---|---|
| **React** | 18.2.0 | UI component framework |
| **TypeScript** | 4.9.5 | Static typing for all components & services |
| **React Router DOM** | 6.20.1 | Client-side routing (SPA navigation) |
| **Redux Toolkit** | 1.9.7 | Global state management |
| **React Redux** | 8.1.3 | React–Redux binding |

### 3.2 Frontend Project Layout

```
frontend/
├── package.json               Dependencies and npm scripts
├── tsconfig.json              TypeScript compiler config
├── tailwind.config.js         Tailwind CSS customisation
├── postcss.config.js          PostCSS pipeline
├── public/
│   ├── index.html             HTML shell
│   └── manifest.json          PWA manifest
├── build/                     Production build output
└── src/
    ├── App.tsx                Root component with all route definitions
    ├── index.tsx             React DOM mount point
    ├── index.css              Global CSS + Tailwind directives
    ├── setupProxy.js          Dev-server proxy for /api → Django
    ├── pages/                 All route-level page components
    ├── components/            Reusable UI components
    ├── contexts/              React Context providers (Auth, Toast)
    ├── hooks/                 Custom React hooks
    ├── services/              API call functions (Axios wrappers)
    ├── store/                 Redux store + slices
    ├── styles/                Additional CSS/SCSS files
    ├── types/                 Shared TypeScript interfaces/types
    └── utils/                 Frontend utility functions
```

### 3.3 Pages (Route-Level Components)

| Page | Path | Description |
|---|---|---|
| `LahjaLanding.tsx` | `/` | Public landing page |
| `LoginPage.tsx` | `/login` | JWT login form |
| `RegisterPage.tsx` | `/register` | User registration |
| `StudentDashboard.tsx` | `/dashboard` | Student main dashboard |
| `LPDashboard.tsx` | `/dashboard/lp` | Language Partner dashboard |
| `AIChat.tsx` | `/ai-chat` | AI dialect coaching chat |
| `AIChatInstancePage.tsx` | `/ai-chat/:id` | Single AI chat thread |
| `AISessionsPage.tsx` | `/ai-sessions` | AI session history |
| `AIAnalytics.tsx` | `/analytics` | AI-generated weakness reports |
| `AICoursesPage.tsx` | `/ai-courses` | AI-generated courses |
| `DailyLoopPage.tsx` | `/daily` | Daily challenges + flashcards |
| `CoursesPage.tsx` | `/courses` | Course catalogue |
| `CourseDetailPage.tsx` | `/courses/:id` | Single course detail |
| `BookSessionPage.tsx` | `/book` | Book a live LP session |
| `TutorSelectionPage.tsx` | `/tutors` | Browse Language Partners |
| `BundleSelectionPage.tsx` | `/bundles` | Session bundle store |
| `DialectBundlesPage.tsx` | `/dialect-bundles` | Bundles filtered by dialect |
| `DialectSelectionPage.tsx` | `/dialects` | Choose a dialect to learn |
| `CheckoutPage.tsx` | `/checkout` | Stripe/PayPal payment flow |
| `SessionCreditsPage.tsx` | `/credits` | Credit wallet view |
| `MySessionsPage.tsx` | `/my-sessions` | Student session history |
| `ChatPage.tsx` | `/chat` | Bundle subscription chat room |
| `ProfilePage.tsx` | `/profile` | User profile & settings |
| `PricingPage.tsx` | `/pricing` | Pricing plans |
| `BecomeTutorPage.tsx` | `/become-tutor` | LP application form |
| `LPAvailabilityPage.tsx` | `/lp/availability` | LP schedule management |
| `LanguagePartnerDashboard.tsx` | `/lp/dashboard` | Alternative LP dashboard |
| `LahjaDialectSelectionPage.tsx` | `/lahja/dialects` | Lahja dialect picker |
| `LahjaMyLearningPage.tsx` | `/lahja/my-learning` | Lahja learning hub |
| `LahjaProductMarketplacePage.tsx` | `/lahja/marketplace` | Lahja bundle marketplace |
| `LahjaSessionBookingPage.tsx` | `/lahja/book` | Lahja-specific booking |
| `LahjaTeachersPage.tsx` | `/lahja/teachers` | Lahja teacher browse |

### 3.4 Components

| Component | Purpose |
|---|---|
| `Navbar.tsx` | Top navigation bar (hidden on login/dashboard) |
| `Footer.tsx` | Site-wide footer |
| `DashboardRouter.tsx` | Routes to correct dashboard by user `type` |
| `DashboardSidebar.tsx` | Side navigation for dashboard sections |
| `DashboardHeader.tsx` | Dashboard top header with user info |
| `ProtectedRoute.tsx` | Wraps routes requiring authentication |
| `BundleCard.tsx` | Session bundle product card |
| `SessionCard.tsx` | Individual session display card |
| `DialectCard.tsx` | Dialect option card |
| `DialectSelector.tsx` | Dialect picker component |
| `BundleChat.tsx` | Bundle subscription chat UI |
| `ProfessionalBookingSystem.tsx` | Full booking calendar/flow |
| `SessionBundleStore.tsx` | Bundle storefront component |
| `SessionCreditsComponent.tsx` | Credit wallet display |
| `BookingProtectionBanner.tsx` | Booking security notice |
| `BookingStatusWidget.tsx` | Live booking status |
| `BookTutorModal.tsx` | Tutor booking modal dialog |
| `Avatar.tsx` / `ProfilePhoto.tsx` | User avatar display |
| `StatsCard.tsx` | Dashboard stat widget |
| `PerformanceDashboard.tsx` | LP performance metrics |
| `AdminDashboardComprehensive.tsx` | Full admin panel UI |

### 3.5 Styling & UI Libraries

| Library | Version | Purpose |
|---|---|---|
| **Tailwind CSS** | 3.3.6 | Utility-first CSS framework |
| **@tailwindcss/forms** | 0.5.7 | Form element reset/styling plugin |
| **@tailwindcss/typography** | 0.5.10 | Prose/markdown typography plugin |
| **PostCSS** | 8.4.32 | CSS transformation pipeline |
| **Framer Motion** | 10.16.16 | Declarative animations |
| **@headlessui/react** | 1.7.17 | Accessible unstyled UI primitives (modals, dropdowns) |
| **@heroicons/react** | 2.0.18 | Heroicons SVG icon set |

### 3.6 Data Fetching & State

| Library | Version | Purpose |
|---|---|---|
| **Axios** | 1.6.2 | HTTP client for all API calls |
| **Redux Toolkit** | 1.9.7 | Store setup, createSlice, createAsyncThunk |
| **React Redux** | 8.1.3 | `useSelector`, `useDispatch` hooks |
| **React Hook Form** | 7.48.2 | Performant form state management |
| **Socket.io-client** | 4.7.4 | Real-time bundle chat rooms |

### 3.7 Data Visualization & 3D

| Library | Version | Purpose |
|---|---|---|
| **Recharts** | 2.8.0 | Chart components (progress, analytics) |


### 3.8 Payments & PWA

| Library | Version | Purpose |
|---|---|---|
| **@stripe/react-stripe-js** | 2.4.0 | Stripe React elements (card form) |
| **@stripe/stripe-js** | 2.2.2 | Stripe.js loader |
| **Workbox** | 6.6.x | Service Worker / PWA caching strategies |

### 3.9 Utility Libraries

| Library | Version | Purpose |
|---|---|---|
| **date-fns** | 2.30.0 | Date formatting and manipulation |
| **date-fns-tz** | 2.0.0 | Timezone-aware date operations |
| **react-select** | 5.8.0 | Advanced searchable select inputs |
| **react-hot-toast** | 2.4.1 | Toast notification system |
| **react-router-dom** | 6.20.1 | SPA routing with nested routes |

### 3.10 Dev Proxy Configuration

`src/setupProxy.js` proxies all `/api` requests to `http://localhost:8000` during development, avoiding CORS issues:

```js
// All /api/* requests in dev → Django backend at :8000
```

---

## 4. AI & INTELLIGENCE LAYER

### 4.1 AI Providers

| Provider | Model | Role |
|---|---|---|
| **Anthropic** | Claude 3.5 Haiku | Tier 1 — fast, cheap, high-volume |
| **OpenAI** | GPT-4o-mini | Tier 2 — smart routing for complex queries |
| **Redis Cache** | — | Tier 0 — zero-cost cached responses |

### 4.2 3-Tier AI Router (`apps/ai_features/ai_router.py`)

```
User Message
     │
     ▼
┌─────────────┐
│ Tier 0:     │  Cache hit? → Serve from Redis instantly (0 cost)
│ Redis Cache │
└──────┬──────┘
       │ Miss
       ▼
┌─────────────┐
│ Tier 1:     │  Simple/routine query + within daily budget?
│ Claude Haiku│  → Fast, cheap Anthropic call
└──────┬──────┘
       │ Complex or Haiku budget exceeded
       ▼
┌─────────────┐
│ Tier 2:     │  Complex query → GPT-4o-mini for smart response
│ GPT-4o-mini │
└─────────────┘
```

**Cost Controls (settings.py):**
```python
AI_DAILY_HAIKU_BUDGET = 40   # Max Haiku calls per user per UTC day
AI_SMART_CALL_THRESHOLD = 8  # Conversation turns before smart routing activates
```

### 4.3 AI Feature Modules

| Module | File | Purpose |
|---|---|---|
| AI Router | `apps/ai_features/ai_router.py` | Complexity scorer, cache lookup, budget guard |
| Chat Views | `apps/ai_features/chat_views.py` | Streaming AI chat endpoints |
| Daily Loop | `apps/ai_features/daily_loop_views.py` | Daily challenge and flashcard views |
| Advice Service | `apps/ai_features/advice_service.py` | Dialect-specific advice generation |
| Feedback Pipeline | `apps/ai_features/feedback_pipeline.py` | Post-session AI feedback generation |
| AI Services | `utils/ai_services.py` | Low-level provider SDK wrappers |
| Daily AI Service | `utils/daily_ai_service.py` | Daily learning loop utilities |

### 4.4 AI-Powered Features

| Feature | Trigger | AI Model Used |
|---|---|---|
| AI Dialect Chat | On user message | Tier 0→1→2 router |
| Post-Session Feedback | After LP session ends | Claude Haiku |
| Weekly Weakness Analysis | Nightly Celery (per student) | Claude Haiku |
| Daily Challenges | Pre-generated weekly batch | Claude Haiku |
| SM-2 Weakness Flashcards | Chained after analysis | Generated from analysis |
| 7-Day Sprint Plan | Weekly, chained after analysis | Claude Haiku (1 call/week) |
| LP Pre-Session Brief | ~30 min before LP session | Claude Haiku → stored in `Session.tutor_notes` |
| Cache Warm-up | On student login | Pre-fills Redis with 3–5 common Q&A |
| AI-Generated Courses | On demand | Claude/GPT |

---

## 5. BACKGROUND TASKS & SCHEDULING

### 5.1 Stack

| Component | Technology | Purpose |
|---|---|---|
| **Task Queue** | Celery 5.3.4 | Async & scheduled task execution |
| **Message Broker** | Redis | Celery task queue transport |
| **Scheduler** | django-celery-beat 2.5.0 | Database-driven periodic task schedule |

### 5.2 Celery Configuration (`learnarabic/celery.py`)

Celery is initialized as a Django-integrated app. Beat schedule entries are stored in the database and managed via the Django admin.

### 5.3 Scheduled Tasks

| Task | Schedule | Description |
|---|---|---|
| `update_user_streaks` | Daily | Resets/updates student `streak_day` field |
| `process_ai_analytics` | Every 5 min | Sends session reminder notifications; triggers LP briefs |
| `run_daily_student_analysis` | Daily | Fan-out per-student: triggers `analyze_student_progress` |
| `analyze_student_progress` | Per-student (chained) | Claude weakness analysis → stores in `StudentAnalytics` |
| `generate_weakness_flashcards` | After analysis (chained) | Creates SM-2 `WeaknessFlashcard` rows |
| `generate_weekly_sprint` | Weekly (chained after analysis) | 7-day personalised sprint plan; skips if sprint < 6 days old |
| `generate_weekly_challenges` | Weekly | Batch-generates `DailyChallenge` rows per dialect × level |
| `precompute_common_responses` | Daily | Pre-warms Redis cache with ~24 common Q&A combinations |
| `generate_lp_session_brief` | ~30 min before LP session | 3-bullet AI coaching note → `Session.tutor_notes` |
| `ensure_cache_warm` | On student login | Pre-fills 3–5 Q&A for student's dialect × level |
| `grade_free_write_challenge` | Async on submission | Grades free-write attempts via Haiku; awards XP |

---

## 6. AUTHENTICATION & SECURITY

### 6.1 Authentication Flow

| Step | Mechanism |
|---|---|
| Login | Email or username + password → JWT pair issued |
| Access Token | 60-minute lifetime |
| Refresh Token | 7-day lifetime |
| Token Revocation | Blacklist on logout (`token_blacklist` app) |
| Custom Backend | `apps.users.auth_backends.EmailOrUsernameModelBackend` |

### 6.2 JWT Configuration

```python
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
}
```

### 6.3 Custom User Model (`apps.users.User`)

```
Field            Type                Notes
─────────────────────────────────────────────────────────────
email            EmailField UNIQUE   USERNAME_FIELD (case-insensitive login)
first_name       CharField(100)
last_name        CharField(100)
phone            CharField(20)       Optional
timezone         CharField           Default: 'UTC'
country          CharField(100)      Optional
type             CharField CHOICES   student / lp / coordinator / admin
xp               PositiveIntegerField  Gamification points
streak_day       PositiveIntegerField  Updated daily by Celery
is_active        BooleanField        Default: True
is_staff         BooleanField        Django admin access
date_joined      DateTimeField       Auto
```

### 6.4 Password Validation

Django's built-in validators are enforced:
- `UserAttributeSimilarityValidator`
- `MinimumLengthValidator`
- `CommonPasswordValidator`
- `NumericPasswordValidator`

### 6.5 Security Utilities

| Module | Purpose |
|---|---|
| `utils/security.py` | General security helper utilities |
| `utils/booking_security.py` | Booking fraud prevention; rate limiting middleware |
| `apps/common/middleware.py` | API security, rate limiting, subscription enforcement |

---

## 7. PAYMENTS LAYER

| Provider | SDK | Use Case |
|---|---|---|
| **Stripe** | `stripe==7.6.0` + `@stripe/react-stripe-js` | Primary card payments |
| **PayPal** | `paypal-rest-sdk==1.13.3` | Alternative payment method |

Payment flow is handled on `CheckoutPage.tsx` on the frontend using Stripe Elements, with server-side confirmation via Stripe webhooks processed in the backend.

### Credit Economy

| Action | Credit Cost |
|---|---|
| Dialect Enrollment | 0.2 credits |
| AI Dialect Chat (per message) | 0.5 credits |
| Live LP Session | 1.0 credit |

---

## 8. DATABASE

### 8.1 Environments

| Environment | Database | Driver |
|---|---|---|
| Development | SQLite 3 (file: `db.sqlite3`) | Built-in |
| Production | PostgreSQL | `psycopg2-binary==2.9.9` |

### 8.2 Cache

| Usage | Backend |
|---|---|
| AI response cache (Tier 0) | Redis (`django-redis`) |
| Celery broker | Redis |
| Session caching | Redis (optional) |

### 8.3 Key Models by App

| App | Key Models |
|---|---|
| `users` | `User`, `Notification` |
| `tutoring` | `Dialect`, `Bundle`, `Session`, `LPProfile`, `Availability` |
| `subscriptions` | `SubscriptionPlan`, `CreditWallet`, `ChatRoom` |
| `ai_features` | `AIConversation`, `AIMessage`, `AIResponseCache`, `StudentAnalytics`, `WeaknessFlashcard`, `DailyChallenge` |
| `courses` | `Course`, `Lesson`, `Enrollment` |
| `lahja` | `SessionBundle`, `PurchasedBundle` |
| `progress` | `LearningPath`, `SkillAssessment` |

---

## 9. API DESIGN

### 9.1 Conventions

- All API endpoints are prefixed with `/api/`
- JSON request and response bodies
- JWT Bearer token required on all authenticated endpoints
- Pagination: page number with 20 items default page size
- OpenAPI 3.0 schema auto-generated via `drf-spectacular`

### 9.2 URL Structure

```
/api/auth/          → Register, Login, Token refresh, Logout
/api/users/         → User profile, Notifications
/api/tutoring/      → Dialects, Bundles, Sessions, LP Profiles
/api/subscriptions/ → Plans, Credits, Chat
/api/ai/            → AI chat, AI sessions, Feedback, Analytics
/api/courses/       → Course catalogue, Enrollment
/api/lahja/         → Legacy session bundle endpoints
/api/common/        → CMS content
```

### 9.3 Real-Time

Socket.io is used for bundle subscription chat rooms. The client (`socket.io-client@4.7.4`) connects to the backend WebSocket server, enabling real-time messaging between enrolled students in the same dialect bundle room.

---

## 10. PROJECT STRUCTURE DEEP DIVE

### 10.1 Frontend State Management

```
src/store/
├── index.ts           Redux store configuration
└── slices/
    ├── authSlice.ts   Auth state (user, tokens, loading)
    ├── ...            Other domain slices
```

### 10.2 Frontend Service Layer

```
src/services/
├── api.ts             Axios instance with JWT interceptor
├── authService.ts     Auth API calls
├── tutorService.ts    LP/Tutor API calls
├── bundleService.ts   Bundle API calls
└── ...
```

### 10.3 Context Providers

```
src/contexts/
├── AuthContext.tsx    Auth state provider (wraps Redux auth)
└── ToastContext.tsx   Toast notification context
```

### 10.4 Routing Architecture (App.tsx)

The app uses React Router v6 with nested routes:

```
/ (public)         → LahjaLanding
/login             → LoginPage
/register          → RegisterPage
/courses           → CoursesPage (public)
/pricing           → PricingPage (public)
/about             → AboutPage  (public)

/dashboard/*       → DashboardRouter (protected)
                       → StudentDashboard
                       → LPDashboard
                       → TutorDashboard

/ai-chat/*         → AIChat + AIChatInstancePage (protected)
/ai-sessions       → AISessionsPage (protected)
/analytics         → AIAnalytics (protected)
/daily             → DailyLoopPage (protected)
/book/*            → BookSessionPage (protected)
/bundles           → BundleSelectionPage (protected)
/checkout          → CheckoutPage (protected)
/lahja/*           → Lahja System Pages (protected)
```

---

## 11. ENVIRONMENT & DEVOPS

### 11.1 Docker / Docker Compose

`docker-compose.yml` provided for containerised local development, covering:
- Django backend service
- Celery worker service
- Redis service
- (PostgreSQL in production)

### 11.2 Environment Variables (`.env`)

All sensitive config is loaded from `.env` via `python-decouple`:

```
SECRET_KEY=...
DATABASE_URL=...
REDIS_URL=...
ANTHROPIC_API_KEY=...
OPENAI_API_KEY=...
STRIPE_SECRET_KEY=...
STRIPE_PUBLISHABLE_KEY=...
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_STORAGE_BUCKET_NAME=...
```

### 11.3 Static & Media Files

| Type | Dev Location | Production |
|---|---|---|
| Static files | `backend/static/` → served by Django | Collected to `staticfiles/`, served by nginx/S3 |
| Media files | `backend/media/` | `django-storages` → AWS S3 |

### 11.4 Frontend Build

```bash
npm run build          # Production build (output: frontend/build/)
npm run type-check     # TypeScript type checking
npm run lint           # ESLint check
npm run build:analyze  # Bundle size analysis via source-map-explorer
```

### 11.5 Backend Commands

```bash
python manage.py migrate           # Apply database migrations
python manage.py createsuperuser   # Create admin user
python manage.py collectstatic     # Collect static files
celery -A learnarabic worker -l info    # Start Celery worker
celery -A learnarabic beat -l info      # Start Celery beat scheduler
```

---

## QUICK REFERENCE SUMMARY

| Layer | Technology |
|---|---|
| Frontend Framework | React 18 + TypeScript |
| Frontend State | Redux Toolkit |
| Frontend Router | React Router DOM v6 |
| Frontend Styling | Tailwind CSS 3 + Framer Motion |
| Frontend HTTP | Axios |
| Frontend Real-time | Socket.io-client |
| Frontend Charts | Recharts |
| Frontend Payments | Stripe Elements |
| Backend Framework | Django 4.2 + DRF 3.14 |
| Backend Language | Python 3.11+ |
| Background Tasks | Celery 5 + Redis |
| Authentication | JWT (SimpleJWT) — 60 min / 7 day |
| Database (Dev) | SQLite 3 |
| Database (Prod) | PostgreSQL |
| Cache / Broker | Redis |
| AI Tier 0 (Cache) | Redis response cache |
| AI Tier 1 (Fast) | Anthropic Claude 3.5 Haiku |
| AI Tier 2 (Smart) | OpenAI GPT-4o-mini |
| Payments | Stripe + PayPal |
| File Storage | AWS S3 (via django-storages + boto3) |
| Containerization | Docker + Docker Compose |
| API Docs | drf-spectacular (OpenAPI 3.0) |
