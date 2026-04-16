# LAHJA — Arabic Dialect Learning Platform
## Complete Product & Technical Reference Document
### Version 3.2 | April 2026

---

## TABLE OF CONTENTS

1. [Product Overview](#1-product-overview)
2. [Platform Architecture](#2-platform-architecture)
3. [User Roles & Journeys](#3-user-roles--journeys)
4. [Database Schema & Tables](#4-database-schema--tables)
5. [API Reference](#5-api-reference)
6. [AI Features](#6-ai-features)
7. [Credit & Billing System](#7-credit--billing-system)
8. [Frontend Structure](#8-frontend-structure)
9. [Setup & Deployment](#9-setup--deployment)
10. [Admin Panel Guide](#10-admin-panel-guide)

---

## 1. PRODUCT OVERVIEW

### 1.1 What is Lahja?

**Lahja (لهجة)** is a professional Arabic dialect learning platform that connects students with Language Partners (LPs) for live 1-on-1 tutoring and provides AI-powered dialect coaching. The name "Lahja" is Arabic for "dialect" — reflecting the platform's core specialization.

### 1.2 Mission Statement

> *Help learners master real-world Arabic dialects through personalized AI coaching and live human tutoring — going beyond Modern Standard Arabic into how people actually speak.*

### 1.3 Core Value Propositions

| Feature | Description |
|---|---|
| **Dialect Specialization** | Focuses on spoken dialects: Levantine, Egyptian, Gulf, Moroccan, MSA |
| **AI Dialect Expert Coach** | 3-tier routed AI (Cache → Haiku → Smart) personalizes every response using live student data |
| **Daily Learning Loop** | Pre-built daily challenges, spaced-repetition flashcards, and advice cards — zero real-time AI cost |
| **Daily Linguistic Analysis** | Background Celery task analyzes chat history nightly and generates weakness reports + flashcards |
| **Live LP Sessions** | Book 1-on-1 sessions with verified Language Partners |
| **Session Bundle System** | Pre-purchase session bundles per dialect; bundles expire automatically |
| **Credit Economy** | Unified credit wallet used across AI chat, AI sessions, and dialect enrollment |
| **XP & Rank System** | Gamified progress with XP earned from sessions, challenges, and flashcard reviews |
| **7-Day Sprint Plan** | Personalised weekly curriculum auto-generated from weakness analysis — one Haiku call/student/week |
| **LP Pre-Session Brief** | AI 3-bullet coaching brief auto-generated ~30 min before each confirmed LP session; stored in `Session.tutor_notes` |

### 1.4 Target Users

- **Students**: Anyone learning Arabic dialects (ages 16–50, global audience)
- **Language Partners (LPs)**: Native or fluent Arabic speakers offering paid tutoring
- **Coordinators/Admins**: Platform staff managing content and users

---

## 2. PLATFORM ARCHITECTURE

### 2.1 Technology Stack

| Layer | Technology |
|---|---|
| **Backend** | Django 5.2 + Django REST Framework |
| **Database** | SQLite (dev) → PostgreSQL (production) |
| **Authentication** | JWT (SimpleJWT), 60-min access + 7-day refresh |
| **AI — Tier 0 (Cache)** | Redis response cache; zero API cost per served request |
| **AI — Tier 1 (Fast)** | Anthropic Claude 3.5 Haiku — cheap/fast, daily budget cap per user |
| **AI — Tier 2 (Smart)** | OpenAI GPT-4o-mini — smart routing for complex queries only |
| **AI Router** | `apps/ai_features/ai_router.py` — complexity scorer + budget guard + cache lookup |
| **Background Tasks** | Celery + Redis |
| **Frontend** | React 18 + TypeScript + Redux Toolkit + Tailwind CSS |
| **Payments** | Stripe + PayPal (configured via env) |
| **Real-time Chat** | Socket.io-client (subscription bundle chat rooms) |

### 2.2 Backend App Structure

```
learnARABIC/backend/
├── learnarabic/          Django project (settings, urls, celery)
└── apps/
    ├── users/            Custom User model, Notifications
    ├── authentication/   Register, Login, JWT token refresh
    ├── tutoring/         Dialects, Bundles, Sessions, LP Profiles   ← CORE
    ├── subscriptions/    Subscription plans, Credit economy, Chat rooms
    ├── ai_features/      AI chat, AI sessions, Feedback, Analytics   ← CORE
    ├── courses/          Courses catalogue, AI-generated courses
    ├── lahja/            Legacy models (SessionBundle, PurchasedBundle — used by subscriptions)
    ├── progress/         LearningPath, SkillAssessment (models only, no active API)
    └── common/           SiteContent CMS
```

### 2.3 Celery Tasks

| Task | Schedule | Purpose |
|---|---|---|
| `users.tasks.update_user_streaks` | Daily | Reset/update student streak_day field |
| `ai_features.tasks.process_ai_analytics` | Every 5 min | Send session reminder notifications |
| `ai_features.tasks.run_daily_student_analysis` | Daily | Fan-out linguistic analysis per student |
| `ai_features.tasks.analyze_student_progress` | (per-student) | Claude-powered weakness analysis, stores in StudentAnalytics; chains flashcard generation |
| `ai_features.tasks.precompute_common_responses` | Daily | Pre-fills AIResponseCache for ~24 common questions × all dialect+level combos |
| `ai_features.tasks.generate_weekly_challenges` | Weekly | Batch-generates 7 DailyChallenge rows per dialect×level pair via Haiku |
| `ai_features.tasks.generate_weakness_flashcards` | (per-student, after analysis) | Creates SM-2 WeaknessFlashcard rows from latest weakness report |
| `ai_features.tasks.grade_free_write_challenge` | (async, on submission) | Grades free-write challenge attempts via Haiku; awards XP |
| `ai_features.tasks.generate_weekly_sprint` | (per-student, weekly — chained after analysis) | Generates a personalised 7-day learning sprint from weakness report; one Haiku call/week; skips if sprint < 6 days old |
| `ai_features.tasks.generate_lp_session_brief` | (async, ~30 min before confirmed LP session) | 3-bullet AI coaching brief prepended to `Session.tutor_notes`; triggered by `process_ai_analytics` scan |
| `ai_features.tasks.ensure_cache_warm` | (async, on each student login) | Pre-fills AIResponseCache with 3–5 common questions for the student's primary dialect × level; skips fresh entries |

#### Cost-Tuning Constants (`learnarabic/settings.py`)

```python
AI_DAILY_HAIKU_BUDGET = 40   # max Haiku calls per user per UTC day
AI_SMART_CALL_THRESHOLD = 8  # conversation turn number before smart routing is considered
```

---

## 3. USER ROLES & JOURNEYS

### 3.1 Roles

| Role | Value | Capabilities |
|---|---|---|
| `student` | default | Browse, enroll, book sessions, use AI features |
| `lp` | Language Partner | Manage availability, conduct sessions, view students |
| `coordinator` | Staff | Manage bundles, approvals, reporting |
| `admin` | Admin | Full Django admin access |

### 3.2 Student Journey

```
Register → Choose Dialect → Browse & Purchase Bundle → Book LP Session
     ↓                                                        ↓
Enroll in Dialect (0.2 credits)                  Attend Session (1.0 credit)
     ↓                                                        ↓
Use AI Dialect Coach (0.5 credits per chat)    Post-session AI Feedback Generated
     ↓                                                        ↓
View AI Analysis Report (Dashboard)          Build towards XP Rank & AI Course Unlock
```

### 3.3 LP Journey

```
Apply as LP → Create LP Profile → Set Weekly Availability
     ↓
Students book sessions from availability calendar
     ↓
Conduct session → Session marked completed → Student XP awarded
```

---

## 4. DATABASE SCHEMA & TABLES

### 4.1 Table: `users` (apps.users.User)

| Column | Type | Notes |
|---|---|---|
| id | BigAutoField PK | |
| email | EmailField UNIQUE | USERNAME_FIELD; case-insensitive login |
| first_name | CharField(100) | |
| last_name | CharField(100) | |
| phone | CharField(20) | optional |
| timezone | CharField default='UTC' | |
| country | CharField(100) | optional |
| type | CharField CHOICES | student / lp / coordinator / admin |
| xp | PositiveIntegerField default=0 | Earned from completing sessions |
| streak_day | PositiveIntegerField default=0 | Updated daily by Celery task |
| is_active | BooleanField default=True | |
| is_staff | BooleanField default=False | Django admin access |
| date_joined | DateTimeField | auto |

### 4.2 Table: `notifications` (apps.users.Notification)

| Column | Type | Notes |
|---|---|---|
| user | FK → users | |
| title | CharField(200) | |
| body | TextField | |
| type | CharField CHOICES | booking / payment / streak / system |
| is_read | BooleanField default=False | |
| created_at | DateTimeField auto | |

---

### 4.3 Table: `dialects` (apps.tutoring.Dialect)

| Column | Type | Notes |
|---|---|---|
| id | PK | |
| name | CharField(100) | e.g. "Egyptian Arabic" |
| code | CharField(10) UNIQUE | e.g. "egy", "lev", "gul" |

### 4.4 Table: `bundles` (apps.tutoring.Bundle)

| Column | Type | Notes |
|---|---|---|
| name | CharField(200) | e.g. "Starter Pack — 5 Sessions" |
| price | DecimalField | Purchase price in USD |
| balance | PositiveIntegerField | Number of sessions included |
| expiration_period | CharField CHOICES | 1_month / 3_months / 6_months / 1_year |
| features | JSONField | List of feature strings for marketing |
| is_active | BooleanField | Controls visibility in catalog |
| is_free_trial | BooleanField | One-per-user free trial flag |
| credits_included | DecimalField default=0 | Credits added to wallet on purchase |
| ai_courses_allocated | PositiveIntegerField default=0 | Free AI courses included |

### 4.5 Table: `students_bundles` (apps.tutoring.StudentBundle)

| Column | Type | Notes |
|---|---|---|
| user | FK → users | |
| bundle | FK → bundles | |
| dialect | FK → dialects | Which dialect this bundle is for |
| user_dialect | FK → user_dialects | Links to enrollment level |
| remaining_session | PositiveIntegerField | Decrements on each booking |
| expiration_date | DateField | Calculated from bundle.expiration_period |
| created_at | DateTimeField | |

### 4.6 Table: `user_dialects` (apps.tutoring.UserDialect)

| Column | Type | Notes |
|---|---|---|
| user | FK → users | |
| dialect | FK → dialects | |
| level | CharField CHOICES | beginner / elementary / intermediate / upper_intermediate / advanced / fluent |
| dialect_xp | PositiveIntegerField default=0 | XP within this dialect |
| skills | JSONField | ["speaking","reading","writing","listening"] |
| topic | CharField | Current focus topic |
| objective | TextField | Personal learning objective |

### 4.7 Table: `lp_profiles` (apps.tutoring.LPProfile)

| Column | Type | Notes |
|---|---|---|
| user | OneToOne → users | |
| bio | TextField | |
| phone | CharField | |
| country | CharField | |
| cv | FileField | optional CV upload |
| dialects | M2M → dialects | Dialects the LP teaches |
| level | CharField | LP's own proficiency |
| rating | DecimalField | Average of reviews (0.0–5.0) |
| rating_count | PositiveIntegerField | |
| hourly_price | DecimalField | |
| currency | CharField default='USD' | |
| is_available | BooleanField | Toggled by LP |

### 4.8 Table: `lp_availability` (apps.tutoring.LPAvailability)

| Column | Type | Notes |
|---|---|---|
| lp | FK → users | |
| day_of_week | PositiveIntegerField 0–6 | 0=Monday |
| start_time | TimeField | |
| end_time | TimeField | |

### 4.9 Table: `sessions` (apps.tutoring.Session)

| Column | Type | Notes |
|---|---|---|
| student | FK → users | |
| lp | FK → users | |
| student_bundle | FK → students_bundles | Deducted from on creation |
| dialect | FK → dialects | |
| start_time | DateTimeField | |
| end_time | DateTimeField | |
| status | CharField CHOICES | pending / confirmed / completed / cancelled_by_student / cancelled_by_lp |
| meeting_link | URLField | Google Meet / Zoom URL |
| xp_awarded | PositiveIntegerField | XP given when completed |
| credit_charge | DecimalField default=1.0 | Credits debited from student wallet |
| transcript | TextField | Optional session notes |
| tutor_notes | TextField | LP private notes |
| feedback_generated | BooleanField | Set by AI feedback pipeline signal |

### 4.10 Table: `transactions` (apps.tutoring.Transaction)

| Column | Type | Notes |
|---|---|---|
| user | FK → users | |
| student_bundle | FK → students_bundles | optional |
| amount | DecimalField | |
| currency | CharField | |
| status | CharField CHOICES | pending / completed / failed / refunded |
| payment_method | CharField | stripe / paypal / bank_transfer / free_trial |
| reference | CharField | Payment gateway reference |

---

### 4.11 Table: `subscription_plans` (apps.subscriptions.SubscriptionPlan)

| Column | Type | Notes |
|---|---|---|
| name | CharField | |
| plan_type | CharField | free / basic / premium / pro / enterprise |
| price | DecimalField | |
| duration_days | PositiveIntegerField | |
| features | JSONField | |
| max_chat_participants | PositiveIntegerField | |
| is_active | BooleanField | |

### 4.12 Table: `credit_balances` (apps.subscriptions.CreditBalance)

| Column | Type | Notes |
|---|---|---|
| user | OneToOne → users | |
| balance | DecimalField | Current credit balance |
| last_updated | DateTimeField | |

### 4.13 Table: `credit_ledger` (apps.subscriptions.CreditLedger) **APPEND-ONLY**

| Column | Type | Notes |
|---|---|---|
| user | FK → users | |
| txn_type | CharField CHOICES | credit_purchase / live_session_debit / ai_voice_debit / ai_video_debit / ai_chat_debit / dialect_enroll / ai_course_unlock / free_trial_credit / bundle_credit |
| amount | DecimalField | Positive = credit, negative = debit |
| balance_after | DecimalField | Snapshot of balance after transaction |
| dialect | FK → dialects optional | |
| ref_student_bundle | FK optional | |
| ref_session | FK optional | |
| ref_ai_chat | FK optional | |
| ref_ai_session | FK optional | |
| ref_ai_course | FK optional | |
| note | CharField | Human-readable description |
| created_at | DateTimeField | |

> ⚠️ This table is **append-only** by design. The admin panel disables add/change operations. Always debit/credit via `credit_service.py`.

---

### 4.14 Table: `student_analytics` (apps.ai_features.StudentAnalytics)

| Column | Type | Notes |
|---|---|---|
| user | OneToOne → users | |
| performance_score | DecimalField 0–100 | |
| quiz_accuracy | DecimalField 0–100 | |
| completion_rate | DecimalField 0–100 | |
| streak_count | PositiveIntegerField | |
| total_study_time | PositiveIntegerField | Minutes |
| learning_pace | CharField | slow / moderate / fast |
| ai_analysis_report | JSONField | Keys: top_3_weaknesses, learning_velocity, recommended_focus, encouragement_hook |
| ai_analysis_updated_at | DateTimeField | Set by daily Celery analyzer task |
| weekly_sprint | JSONField | Personalised 7-day sprint plan. Shape: `{week_theme, days:[{day, focus, task, minutes}], goal}`. Generated by `generate_weekly_sprint` task |
| sprint_generated_at | DateTimeField (nullable) | Timestamp of last sprint generation; used to skip re-generation if < 6 days old |

### 4.15 Table: `ai_chat_instances` (apps.ai_features.AIChatInstance)

| Column | Type | Notes |
|---|---|---|
| student | FK → users | |
| dialect | FK → dialects optional | Focus dialect for this chat |
| user_dialect | FK → user_dialects optional | Enrollment level snapshot |
| status | CharField | active / closed / limit_reached |
| message_count | PositiveIntegerField | Total student+assistant turns |
| context_snapshot | JSONField | build_student_profile_vector() at chat creation |
| credit_charge | DecimalField default=0.5 | |
| closed_at | DateTimeField optional | |
| feedback_generated | BooleanField | |

**MAX_MESSAGES = 25** — hard cap enforced server-side.

### 4.16 Table: `ai_chat_messages` (apps.ai_features.AIChatMessage)

| Column | Type | Notes |
|---|---|---|
| chat | FK → ai_chat_instances | |
| role | CharField | user / assistant / system |
| content | TextField | |
| created_at | DateTimeField | |

### 4.17 Table: `ai_sessions` (apps.ai_features.AISession)

| Column | Type | Notes |
|---|---|---|
| student | FK → users | |
| session_type | CharField | voice / video |
| dialect | FK → dialects optional | |
| user_dialect | FK → user_dialects optional | |
| status | CharField | active / completed / cancelled / scheduled |
| transcript | TextField | |
| audio_url | URLField | |
| context_snapshot | JSONField | Profile vector at creation |
| credit_charge | DecimalField default=0.5 | |
| scheduled_for | DateTimeField optional | Must be ≥ 1 hr in future |
| reminder_at | DateTimeField | scheduled_for − 30 min |
| reminder_sent | BooleanField | |
| started_at | DateTimeField | auto |
| ended_at | DateTimeField optional | |
| feedback_generated | BooleanField | |

### 4.18 Table: `session_feedback_logs` (apps.ai_features.SessionFeedbackLog)

| Column | Type | Notes |
|---|---|---|
| student | FK → users | |
| source_type | CharField | live_tutor / ai_voice / ai_video / ai_chat |
| live_session | FK optional | |
| ai_session | FK optional | |
| ai_chat | FK optional | |
| grammar_score | DecimalField 0–100 | |
| pronunciation_score | DecimalField 0–100 | |
| fluency_score | DecimalField 0–100 | |
| vocabulary_score | DecimalField 0–100 | |
| strengths | JSONField | list of strings |
| weaknesses | JSONField | list of strings |
| recommendations | JSONField | list of strings |
| raw_ai_feedback | TextField | Raw LLM response |
| generated_at | DateTimeField | |

---

### 4.19 Table: `ai_response_cache` (apps.ai_features.AIResponseCache) *(v2)*

Pre-computed AI responses for common questions. Served at zero real-time API cost.

| Column | Type | Notes |
|---|---|---|
| dialect_code | CharField(10) | e.g. "egy", "lev" |
| level | CharField(30) | beginner / intermediate / etc. |
| message_hash | CharField(24) | SHA-256(dialect+level+normalized_message), 24 chars |
| response_text | TextField | Cached AI reply |
| hit_count | PositiveIntegerField | Incremented on each cache hit |
| expires_at | DateTimeField | Default: 7 days from creation |
| created_at | DateTimeField | auto |

**Unique constraint:** `(dialect_code, level, message_hash)`

### 4.20 Table: `daily_challenges` (apps.ai_features.DailyChallenge) *(v2)*

Pre-built daily learning challenges generated weekly by Celery.

| Column | Type | Notes |
|---|---|---|
| dialect | FK → dialects | |
| level | CharField(30) | |
| challenge_date | DateField | |
| challenge_type | CharField CHOICES | fill_blank / translate / pick_correct / free_write / scenario |
| prompt | TextField | The challenge question |
| correct_answer | CharField | Hidden until after attempt |
| options | JSONField | For pick_correct: list of 4 choice strings; else null |
| explanation | TextField | Revealed after attempt |
| xp_reward | PositiveIntegerField default=10 | XP awarded on correct answer |

**Unique constraint:** `(dialect, level, challenge_date)`

### 4.21 Table: `challenge_attempts` (apps.ai_features.ChallengeAttempt) *(v2)*

One row per student per challenge.

| Column | Type | Notes |
|---|---|---|
| student | FK → users | |
| challenge | FK → daily_challenges | |
| submitted_answer | TextField | Student's answer |
| is_correct | BooleanField | |
| xp_earned | PositiveIntegerField default=0 | |
| ai_feedback | TextField | Haiku feedback for free_write type (async) |
| attempted_at | DateTimeField | auto |

**Unique constraint:** `(student, challenge)`

### 4.22 Table: `weakness_flashcards` (apps.ai_features.WeaknessFlashcard) *(v2)*

SM-2 spaced-repetition flashcards generated from each student's nightly weakness analysis.

| Column | Type | Notes |
|---|---|---|
| student | FK → users | |
| dialect | FK → dialects | |
| tag | CharField | Weakness tag, e.g. "hollow_verbs" |
| front | TextField | Question side |
| back | TextField | Answer / explanation |
| ease_factor | FloatField default=2.5 | SM-2 ease factor |
| interval_days | PositiveIntegerField default=1 | Days until next review |
| repetitions | PositiveIntegerField default=0 | Total correct reviews |
| next_review_at | DateTimeField | Scheduled next review time |
| is_mastered | BooleanField default=False | True after 5 reps at quality ≥ 4 |
| created_at | DateTimeField | auto |

`schedule_next(quality: 0–5)` method implements SM-2 algorithm and updates all scheduling fields.

### 4.23 Table: `ai_call_logs` (apps.ai_features.AICallLog) *(v2)* **APPEND-ONLY**

Immutable cost-tracking log for every AI API call made by the platform.

| Column | Type | Notes |
|---|---|---|
| user | FK → users optional | null for background tasks |
| tier | PositiveSmallIntegerField | 0=cache / 1=haiku / 2=smart |
| source | CharField CHOICES | 15 sources: claude_chat / lp_assistant / daily_advice / precompute / challenges / flashcards / grading / analyzer / etc. |
| model_name | CharField | e.g. "claude-3-5-haiku-20241022" |
| prompt_tokens | PositiveIntegerField | |
| completion_tokens | PositiveIntegerField | |
| estimated_cost_usd | DecimalField(8,6) | Calculated at call time |
| from_cache | BooleanField default=False | True if response served from AIResponseCache |
| latency_ms | PositiveIntegerField | Round-trip time |
| created_at | DateTimeField | auto |

> ⚠️ **APPEND-ONLY** — Admin panel disables add/change/delete. Query only via Django ORM or `GET /api/ai/ai-call-stats/`.

---

### 4.24 Table: `ai_prompt_templates` (apps.ai_features.AIPromptTemplate) *(v3)*

Admin-editable prompt templates with A/B variant support. Allows changing AI prompts without code deploys.

| Column | Type | Notes |
|---|---|---|
| id | PK | |
| key | CharField(100) | Logical prompt name, e.g. `"weakness_analyzer"` |
| content | TextField | The full prompt text |
| variant | CharField(1) default='A' | A/B test variant identifier |
| is_active | BooleanField default=True | Only active prompts are returned by `get_prompt()` |
| notes | TextField (blank) | Internal notes for admins |
| created_at | DateTimeField auto | |
| updated_at | DateTimeField auto | |

**Unique constraint:** `(key, variant)`

**Class method:** `AIPromptTemplate.get_prompt(key, fallback='')` — returns `content` of the active record matching `key`, or `fallback` if none found.

**DB table:** `ai_prompt_templates`

---

## 5. API REFERENCE

Base URL: `http://localhost:8000/api/`
Authentication: `Authorization: Bearer <access_token>` (JWT)

### 5.1 Authentication

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register/` | Public | Create student account |
| POST | `/auth/login/` | Public | Returns access + refresh tokens. Also fires `ensure_cache_warm.delay()` asynchronously to pre-warm AI cache for the student's primary dialect |
| POST | `/auth/token/refresh/` | Public | Refresh access token |

**Register body:**
```json
{ "email": "user@example.com", "password": "...", "first_name": "Ahmed", "last_name": "Ali" }
```

**Login body:**
```json
{ "email": "user@example.com", "password": "..." }
```

**Response:**
```json
{ "user": {...}, "access": "eyJ...", "refresh": "eyJ..." }
```

### 5.2 Users

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET/PATCH | `/users/me/` | Auth | Get or update current user profile |
| GET | `/users/notifications/` | Auth | List notifications |
| PATCH | `/users/notifications/{pk}/read/` | Auth | Mark one as read |
| POST | `/users/notifications/read-all/` | Auth | Mark all as read |

### 5.3 Tutoring

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/tutoring/dialects/` | Public | List all dialects |
| GET | `/tutoring/bundles/` | Public | List bundles (hides free trial if already claimed) |
| GET | `/tutoring/lps/` | Public | List Language Partners (filterable by `?dialect_id=`) |
| GET | `/tutoring/lps/{id}/availability/` | Public | LP weekly availability slots |
| GET | `/tutoring/lps/{id}/reviews/` | Public | Reviews for an LP |
| GET/PATCH | `/tutoring/my-lp-profile/` | Auth (LP) | Manage own LP profile |
| GET/POST | `/tutoring/my-availability/` | Auth (LP) | List or add availability |
| POST | `/tutoring/my-availability/bulk/` | Auth (LP) | Replace full weekly schedule |
| GET/POST | `/tutoring/my-bundles/` | Auth | List purchased bundles or buy one |
| GET/POST | `/tutoring/my-dialects/` | Auth | List enrolled dialects or enroll |
| POST | `/tutoring/enroll-dialect/` | Auth | Enroll in a dialect (costs 0.2 credits) |
| GET/POST | `/tutoring/my-sessions/` | Auth | List or book a session |
| GET | `/tutoring/lp-sessions/` | Auth (LP) | LP's upcoming sessions |
| GET | `/tutoring/my-students/` | Auth (LP) | Students enrolled with this LP |
| GET/POST | `/tutoring/my-transactions/` | Auth | Payment transactions |
| POST | `/tutoring/reviews/` | Auth | Submit a session review |

### 5.4 AI Features

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/ai/credits/balance/` | Auth | Current credit balance + recent ledger |
| GET | `/ai/daily-advice/` | Auth | Today's personalised advice card |
| GET/POST | `/ai/chat-instances/` | Auth | List or open a new AI chat (costs 0.5 credits) |
| GET/POST | `/ai/chat-instances/{pk}/` | Auth | Retrieve chat with messages or close it |
| POST | `/ai/chat-instances/{pk}/send/` | Auth | Send a message to the AI (enforces 25 msg cap); response includes `tier` + `from_cache` |
| GET/POST | `/ai/ai-sessions/` | Auth | List or create AI voice/video session |
| POST | `/ai/ai-sessions/{pk}/complete/` | Auth | Mark AI session as finished |
| GET | `/ai/feedback/` | Auth | Student's post-session feedback logs |
| GET/POST | `/ai/ai-courses/` | Auth | List or view AI-generated courses |
| POST | `/ai/ai-courses/generate/` | Auth | Generate a new AI course for a dialect |
| GET/POST | `/ai/student-analysis/` | Auth | GET: latest AI analysis report; POST: trigger fresh analysis |
| POST | `/ai/claude-chat/` | Auth | Stateless Claude chat routed via ai_router (3-tier) |
| POST | `/ai/lp-assistant/` | Auth (LP) | AI teaching coach for Language Partners |
| GET | `/ai/analytics/` | Auth | Aggregate learning analytics with AI commentary |
| GET | `/ai/daily-loop/` | Auth | Full daily snapshot: advice + challenge + flashcards_due + todos checklist |
| GET | `/ai/daily-loop/challenge/` | Auth | Today's pre-baked challenge (options hidden after first submission) |
| POST | `/ai/daily-loop/challenge/submit/` | Auth | Submit challenge answer; instant grading for pick_correct/fill_blank; async for free_write |
| GET | `/ai/daily-loop/flashcards/` | Auth | Up to 10 SM-2 flashcards due for review |
| POST | `/ai/daily-loop/flashcards/{pk}/review/` | Auth | Submit review quality (0–5); updates SM-2 schedule; awards 3 XP |
| GET | `/ai/ai-call-stats/` | Auth | Admin: 30-day platform breakdown by tier/model/source. Students: own cache-hit rate |

**Daily Loop response shape (`GET /api/ai/daily-loop/`):**
```json
{
  "advice": "...",
  "challenge": { "id": 12, "prompt": "...", "type": "pick_correct", "options": [...], "xp_reward": 10 },
  "flashcards_due": 4,
  "analysis_summary": { "top_weakness": "...", "learning_velocity": "Steady" },
  "daily_todos": [
    { "id": "challenge", "label": "Complete today's challenge", "done": false, "xp": 10 },
    { "id": "flashcards", "label": "Review 4 flashcards", "done": false, "xp": 12 },
    { "id": "chat", "label": "Send 1 AI chat message", "done": false, "xp": 5 }
  ]
}
```

### 5.5 Subscriptions

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/subscriptions/plans/` | Auth | List subscription plans |
| GET | `/subscriptions/my-subscription/` | Auth | Current subscription status |
| POST | `/subscriptions/subscribe/` | Auth | Subscribe to a plan |
| POST | `/subscriptions/cancel/` | Auth | Cancel subscription |
| GET | `/subscriptions/credit-balance/` | Auth | Credit balance |
| GET | `/subscriptions/my-bundles/` | Auth | Active session bundles |
| GET | `/subscriptions/my-bundles/by-dialect/{id}/` | Auth | Bundles for a specific dialect |
| POST | `/subscriptions/check-booking-eligibility/` | Auth | Check if student can book a session |
| GET | `/subscriptions/chat/room/` | Auth | Get subscription chat room |
| POST | `/subscriptions/chat/room/{id}/send/` | Auth | Send chat message |
| GET | `/subscriptions/chat/room/{id}/messages/` | Auth | Message history |

---

## 6. AI FEATURES

### 6.1 The Three-Tier AI Architecture (v2)

All AI calls are routed through `apps/ai_features/ai_router.py`. The router selects the cheapest tier that can satisfactorily answer the request.

```
User Message
     │
     ▼
[Tier 0] Redis Cache lookup  ──── HIT ──────────────────► serve cached reply (0 API cost)
     │ MISS
     ▼
[Complexity Score]  0 = simple greeting/vocab  →  Tier 1 (Haiku)
                    1 = medium grammar/phrase  →  Tier 1 (Haiku)
                    2 = complex analysis/essay →  Tier 2 (Smart) if budget allows
     │
     ▼
[Budget Check]  daily Haiku calls < 40 per user?
     │ YES →  call Haiku  (claude-3-5-haiku-20241022, max_tokens=700)
     │ NO  →  call Smart  (gpt-4o-mini, max_tokens=900)  [still 15× cheaper than gpt-4o]
     │
     ▼
[Log]  AICallLog entry (tier, model, tokens, cost_usd, latency_ms, from_cache)
```

#### Tier Summary

| Tier | Model | Cost | Used For |
|---|---|---|---|
| 0 — Cache | Redis | $0.00 | Identical/near-identical common questions |
| 1 — Haiku | claude-3-5-haiku-20241022 | ~$0.001 | Simple-medium queries, daily budget < 40 |
| 2 — Smart | gpt-4o-mini | ~$0.002 | Complex queries or when Haiku budget exhausted |

### 6.2 System Prompt + Compressed Context Injection

Every live chat turn uses **two separate prompt layers**:

#### Layer 1 — System Prompt (Permanent Identity)
Defined as `DIALECT_EXPERT_SYSTEM_PROMPT` in `chat_views.py`. Sets the AI's persona as "Dialect Expert Coach": supportive, data-driven, culturally insightful, responds in student's language, always includes transliteration.

#### Layer 2 — Context Injection (Per-Message, Compressed)
Built by `_build_context_injection()`. Compressed in v2 to a **single-line header** (~280 tokens vs ~900 tokens in v1 — **69% reduction**):

```
[Egyptian Arabic|intermediate|skills:speaking/listening|topic:food|weakness:hollow verbs|xp:340/streak:12d|perf:74%]
How do I say "I want to eat" in Egyptian Arabic?
```

### 6.3 Daily AI Analyzer (Background Task)

Runs nightly via Celery Beat. For each active student (has sent ≥ 1 chat message):
1. Fetches last 50 student chat messages
2. Sends to Claude Haiku with the Analyzer Prompt
3. Parses the JSON response; stores in `StudentAnalytics.ai_analysis_report`
4. Chains `generate_weakness_flashcards.delay(user_id)` to create new SM-2 cards
5. Chains `generate_weekly_sprint.delay(user_id)` to generate/refresh the student's 7-day learning sprint (skipped if sprint < 6 days old)

**Analyzer output schema:**
```json
{
  "top_3_weaknesses": ["Gender agreement errors", "Hollow verb conjugation", "Emphatic consonant pronunciation"],
  "learning_velocity": "Steady",
  "recommended_focus": "Focus on Levantine verb conjugation patterns in daily context",
  "encouragement_hook": "Your vocabulary growth is impressive — you're ready for more complex sentences!"
}
```

### 6.4 Daily Learning Loop (5 Retention Features)

The Daily Loop (`daily_loop_views.py`) delivers all retention mechanics at **zero real-time AI cost** — all content is pre-generated by background Celery tasks.

| Feature | How It Works | AI Cost |
|---|---|---|
| **Daily Challenge** | Pre-built by `generate_weekly_challenges` Celery task (7 days at a time). Types: fill_blank, translate, pick_correct, free_write | $0 at serve time |
| **SM-2 Flashcards** | Generated by `generate_weakness_flashcards` from nightly analysis. SM-2 algorithm schedules next review | $0 at review time |
| **Daily Advice Card** | Pre-generated by background task; served from DB | $0 at serve time |
| **Weakness Report** | Served from `StudentAnalytics.ai_analysis_report` (last nightly run) | $0 at serve time |
| **AI Call Stats** | Aggregated from `AICallLog` table | $0, DB query only |
| **7-Day Sprint Plan** | Pre-generated by `generate_weekly_sprint` task (chained after nightly analysis, one Haiku call/week). Served from `StudentAnalytics.weekly_sprint` | $0 at serve time |

**Free-write grading** is the only real-time cost: a short Haiku call (~200 tokens) triggered only when a student submits a free-write type challenge.

### 6.5 Spaced Repetition (SM-2 Algorithm)

`WeaknessFlashcard.schedule_next(quality)` implements the SM-2 algorithm:

- `quality` ranges 0–5 (0 = blackout, 5 = perfect)
- Adjusts `ease_factor`, `interval_days`, `repetitions`
- `is_mastered = True` after 5 repetitions at quality ≥ 4
- Cards appear in `/api/ai/daily-loop/flashcards/` ordered by `next_review_at`

### 6.6 AI Models Used

| Use Case | Model | Format |
|---|---|---|
| Live dialect chat (tier 1) | claude-3-5-haiku-20241022 | Conversational |
| Live dialect chat (tier 2) | gpt-4o-mini | Conversational |
| LP teaching assistant | claude-3-5-haiku-20241022 | Conversational |
| Analytics commentary | claude-3-5-haiku-20241022 | Structured markdown |
| Daily linguistic analysis | claude-3-5-haiku-20241022 | JSON |
| Weekly challenge generation | claude-3-5-haiku-20241022 | JSON array (batch) |
| Weakness flashcard generation | claude-3-5-haiku-20241022 | JSON array (batch) |
| Weekly sprint generation | claude-3-5-haiku-20241022 | JSON (`{week_theme, days:[...], goal}`) |
| LP pre-session coaching brief | claude-3-5-haiku-20241022 | 3-bullet plain text |
| Free-write grading | claude-3-5-haiku-20241022 | SCORE: N extraction |
| Response cache pre-compute | claude-3-5-haiku-20241022 | Conversational |
| Post-session feedback | GPT-4o | JSON (structured output) |
| AI course generation | GPT-4o | JSON (structured output) |
| Daily advice card | GPT-4o | JSON |

### 6.7 Cost & Usage Strategy

| Feature | Credits | Frequency |
|---|---|---|
| Open AI chat instance | 0.5 credits | Per chat (max 25 messages) |
| AI voice session | 0.5 credits | Per session |
| AI video session | 0.5 credits | Per session |
| Dialect enrollment | 0.2 credits | One-time per dialect |
| Live session (LP) | 1.0 credit | Per session |
| AI linguistic analysis | Free | Daily, background Celery task |
| Daily advice card | Free | Daily, generated on first login |
| Daily challenge | Free | Pre-generated weekly in batches |
| Flashcard reviews | Free | SM-2 scheduled, no AI at review time |
| Free-write grading | Free to user | ~200-token Haiku call (platform cost only) |

---

## 7. CREDIT & BILLING SYSTEM

### 7.1 How Credits Work

Credits are the internal currency. Students earn them through bundle purchases and spend them on sessions and AI features. The `CreditBalance` table maintains a running total; every change creates an immutable entry in `CreditLedger`.

### 7.2 Credit Service (`credit_service.py`)

```python
from apps.subscriptions.credit_service import debit_credits, credit_user, get_balance

# Credit a user (e.g., on bundle purchase)
credit_user(user, amount=5.0, txn_type='bundle_credit', note='Starter 5-Session Bundle')

# Debit a user (e.g., on session booking)
debit_credits(user, txn_type='live_session_debit', note='Session #42')

# Check balance
balance = get_balance(user)  # returns Decimal
```

Raises `InsufficientCreditsError` if balance would go negative.

### 7.3 Bundle Purchase Flow

1. Student selects bundle via `GET /api/tutoring/bundles/`
2. Payment processed (Stripe/PayPal) via `POST /api/tutoring/my-bundles/`
3. `StudentBundle` created with `remaining_session = bundle.balance`
4. `bundle.credits_included` credited to wallet
5. `CreditLedger` entry created with `txn_type='bundle_credit'`
6. If `bundle.ai_courses_allocated > 0`, student can generate AI courses for free

---

## 8. FRONTEND STRUCTURE

### 8.1 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| React + TypeScript | 18 / 4.9 | UI framework |
| Redux Toolkit + RTK Query | 1.9 | State management (`store/store.ts`) |
| React Router | v6 | Client-side routing + nested protected routes |
| Tailwind CSS | 3.3 | Utility-first styling with custom Modern Heritage theme |
| Framer Motion | 10 | Page transitions, stagger animations |
| Recharts | 2.8 | Analytics charts in AI Analytics + dashboards |
| Axios | 1.6 | HTTP client; proxy → `http://127.0.0.1:8000` |
| React Hook Form | 7.48 | Form validation (login, register, booking) |
| React Hot Toast | 2.4 | Toast notifications |
| Headless UI | 1.7 | Accessible modal, dialog, disclosure primitives |
| Heroicons | 2.0 | SVG icon set |
| date-fns | 2.30 | Date formatting and timezone handling |
| Socket.io-client | 4.7 | Real-time subscription chat rooms |
| @stripe/react-stripe-js | 2.4 | Stripe payment elements |

### 8.2 Redux Store (`src/store/store.ts`)

Single store with **9 slices**:

| Slice | File | Key State | Key Async Thunks |
|---|---|---|---|
| `auth` | `authSlice.ts` | `user: LahjaUser`, `accessToken`, `refreshToken`, `isAuthenticated` | `loginThunk`, `registerThunk`, `refreshTokenThunk`, `fetchCurrentUserThunk` |
| `ai` | `aiSlice.ts` | `chatInstances`, `messages`, `dailyLoop`, `challenge`, `challengeResult`, `flashcardsDue`, `weeklySprint`, `creditBalance` | `fetchChatInstances`, `sendChatMessage`, `fetchDailyLoop`, `submitChallenge`, `reviewFlashcard`, `fetchCreditBalance` |
| `sessions` | `sessionsSlice.ts` | `sessions: TutoringSession[]`, `bundles: StudentBundle[]`, `lps: LanguagePartner[]` | `fetchMySessions`, `fetchMyBundles`, `fetchLPs`, `bookSessionThunk` |
| `courses` | `courseSlice.ts` | Course catalogue and enrollment | — |
| `dialect` | `dialectSlice.ts` | Dialect list, user enrollments, active dialect | `fetchUserDialects` |
| `progress` | `progressSlice.ts` | XP, streak, achievements | — |
| `subscription` | `subscriptionSlice.ts` | Plan, status, expiresAt, features | — |
| `tutoring` | `tutoringSlice.ts` | tutors, bookedSessions (legacy stubs) | — |
| `ui` | `uiSlice.ts` | Loading states, modal visibility | — |

> **Auth persistence**: `authSlice` initialises from `localStorage` (`access_token`, `refresh_token`). The `AuthContext` is the primary runtime auth source; Redux auth slice provides a secondary typed store for components using `useSelector`.

**Type exports from `authSlice.ts`:**
```typescript
export interface LahjaUser {
  id: number; email: string; first_name: string; last_name: string;
  type: 'student' | 'lp' | 'coordinator' | 'admin';
  xp: number; streak_day: number; timezone: string; is_staff: boolean;
}
```

### 8.3 Page Routes

| Route | Page | Auth |
|---|---|---|
| `/` | HomePagePro | Public |
| `/login` | LoginPage | Public |
| `/register` | RegisterPage | Public |
| `/courses` | CoursesPage | Public |
| `/pricing` | PricingPage | Public |
| `/about` | AboutPage | Public |
| `/become-tutor` | BecomeTutorPage | Public |
| `/dashboard` | DashboardRouter (→ Student/LP/Admin dash) | Auth |
| `/profile` | ProfilePage | Auth |
| `/dialect-selection` | DialectSelectionPage | Auth |
| `/bundle-selection` | BundleSelectionPage | Auth |
| `/bundle-dialect-select` | BundleDialectSelectPage | Auth |
| `/checkout` | CheckoutPage | Auth |
| `/booking/select-tutor` | TutorSelectionPage | Auth |
| `/booking/availability/:tutorId` | AvailabilityBookingPage | Auth |
| `/booking/confirmation` | BookingConfirmationPage | Auth |
| `/booking` | TutoringBookingPage | Auth |
| `/my-sessions` | MySessionsPage | Auth |
| `/book-session` | BookSessionPage | Auth |
| `/ai-chat` | AIChat | Auth |
| `/ai-chat-sessions` | AIChatInstancePage | Auth |
| `/ai-sessions` | AISessionsPage | Auth |
| `/ai-courses` | AICoursesPage | Auth |
| `/analytics` | AIAnalytics | Auth |
| `/session-credits` | SessionCreditsPage | Auth |
| `/chat` | ChatPage | Auth |
| `/dialect-bundles/:dialectId` | DialectBundlesPage | Auth |
| `/daily-loop` | DailyLoopPage | Auth |
| `/lahja/dialects` | LahjaDialectSelectionPage | Auth |
| `/lahja/teachers` | LahjaTeachersPage | Auth |
| `/lahja/book/:teacherId` | LahjaSessionBookingPage | Auth |
| `/lahja/marketplace` | LahjaProductMarketplacePage | Auth |
| `/lahja/my-learning` | LahjaMyLearningPage | Auth |

### 8.4 Key Services (`src/services/`)

| File | Purpose |
|---|---|
| `api.ts` | RTK Query base API (auth endpoints) |
| `apiService.ts` | Axios-based general API calls |
| `aiServicesAPI.ts` | All `/api/ai/` calls (legacy; superseded by `lahjaAIApi.ts`) |
| `lahjaAIApi.ts` | Complete Axios AI service — all real endpoints, Bearer auto-injection, 401 redirect. Groups: `aiChatApi`, `aiSessionApi`, `dailyLoopApi`, `creditsApi`, `analyticsApi`, `tutoringApi`, `adviceApi` |
| `bookingApi.ts` | RTK Query booking endpoints |
| `chatService.ts` | Subscription chat room calls |
| `profileService.ts` | Profile CRUD |
| `siteContentService.ts` | CMS content loading |

### 8.4.1 Custom Hooks (`src/hooks/`)

| File | Purpose |
|---|---|
| `useAIChat.ts` | Chat lifecycle: credit guard (< 0.5 blocks open), optimistic messages, 25-msg cap, tier/cache display |
| `useDailyLoop.ts` | Daily loop: auto-fetches on mount, exposes `submitAnswer`, `reviewCard`, `refreshFlashcards`, derived progress metrics |
| `useUserDialects.ts` | User dialect enrollments with caching |
| `useLahjaApi.ts` | Generic API hook with loading/error state |
| `usePerformance.ts` | Performance monitoring |
| `redux.ts` | Typed `useAppDispatch` / `useAppSelector` wrappers |

### 8.4.2 UI Component Library (`src/components/ui/` + `src/components/widgets/`)

**`src/components/ui/`** — General-purpose reusable components

| Component | Props summary | Notes |
|---|---|---|
| `Button.tsx` | `variant` (primary/secondary/ghost/danger), `size` (xs→xl), `isLoading`, `leftIcon`, `rightIcon`, `href` | Wraps `<a>` or `<Link>` when `href` given |
| `Card.tsx` | `children`, `className`, padding/shadow variants | Base card container |
| `Modal.tsx` | `isOpen`, `onClose`, `title`, `children` | Headless UI Dialog |
| `FormInput.tsx` | `label`, `error`, `...inputProps` | Styled `<input>` with label + error |
| `FormSelect.tsx` | `label`, `options`, `error` | Styled `<select>` |
| `FormTextarea.tsx` | `label`, `rows`, `error` | Styled `<textarea>` |
| `FormCheckbox.tsx` | `label`, `checked`, `onChange` | Styled checkbox |
| `Loading.tsx` | `size`, `text` | Spinner with optional label |
| `PageLoader.tsx` | — | Full-page loading overlay |
| `ErrorBoundary.tsx` | — | React error boundary wrapper |
| `AnimatedSection.tsx` | `animation` | Intersection-observer reveal |
| **`FlashcardComponent.tsx`** *(v3.2)* | `card: WeaknessFlashcard`, `onReview(quality)`, `isReviewing` | SM-2 flip card; 6 quality buttons; shows SM-2 meta (interval, reps, ease factor) |
| **`ChallengeCard.tsx`** *(v3.2)* | `challenge: DailyChallenge`, `result: ChallengeSubmitResponse \| null`, `onSubmit(answer)`, `isSubmitting` | All 5 challenge types; pick_correct grid; async grading spinner for free_write/scenario |

**`src/components/widgets/`** — Feature-specific widgets

| Widget | Data source | Notes |
|---|---|---|
| `TierBadge.tsx` | `tier: AITier`, `fromCache?: boolean` | ⚡ green=cache · 🤖 blue=haiku · 🧠 purple=smart |
| `WeeklySprintWidget.tsx` | `sprint: WeeklySprint` | Accordion 7-day plan; today expanded; past days at 60% opacity |
| `CreditBalanceWidget.tsx` | Internal fetch | Shows current credit balance |
| `DailyAdviceCard.tsx` | `GET /api/ai/daily-advice/` | Renders advice + bullet points with accent dots |
| `FeedbackCard.tsx` | `SessionFeedbackLog` shape | Shows grammar/pronunciation/fluency/vocabulary scores |

---

### 8.5 Design System & Theme — "Modern Heritage Palette"

The UI uses a custom Tailwind theme defined in `tailwind.config.js` and `src/styles/design-system.css`. The palette is named **"Modern Heritage"** — teal + terracotta + gold, evoking Arabic cultural aesthetics while staying clean and modern.

#### Color Tokens

| Token | Hex | Usage |
|---|---|---|
| `primary-500` / `--color-primary` | `#006D77` | Deep Teal — nav bar, main buttons, headings, active states |
| `secondary-500` / `--color-secondary` | `#E29578` | Terracotta — CTA buttons, badges, highlights, hover accents |
| `accent-500` / `--color-accent` | `#EDC06A` | Muted Gold — star ratings, XP markers, progress bars, icons |
| `success-400` / `--color-success` | `#769656` | Sage Green — correct answers, completed status |
| `error-400` / `--color-error` | `#C96E6E` | Soft Brick Red — errors, warnings (terracotta family) |
| `background.DEFAULT` / `--color-bg` | `#F8F5F0` | Soft Cream — page background |
| `background.card` | `#FFFFFF` | Card backgrounds |
| `border.DEFAULT` | `#E5E0D8` | Warm border matching cream background |
| `text.primary` / `--color-text` | `#2B2D42` | Charcoal — body text |
| `text.secondary` | `#5a5c70` | Lighter charcoal — secondary labels |
| `text.muted` | `#9a9baa` | Muted helper text |

> **Naming convention:** `primary` and `brand` tokens are identical (both point to the Deep Teal scale). Use `brand-*` for marketing contexts and `primary-*` for component states.

#### Named Gradients (`backgroundImage` in Tailwind config)

| Name | CSS | Used For |
|---|---|---|
| `hero-gradient` | `135deg, #F8F5F0 → #e8f4f5 → #c2e4e8` | Hero sections, landing page |
| `teal-gradient` | `135deg, #006D77 → #0a979f → #47aeb7` | Buttons, nav gradient overlays |
| `gold-gradient` | `135deg, #EDC06A → #f0d080 → #d4a84e` | XP cards, achievement badges |
| `terracotta-gradient` | `135deg, #E29578 → #efae8d → #d47a5c` | CTA banners, secondary buttons |
| `arabic-heritage` | `135deg, #006D77 → #EDC06A → #E29578` | Brand hero, dialect cards |

#### Named Shadows (`boxShadow` in Tailwind config)

| Name | Purpose |
|---|---|
| `shadow-soft` | Subtle card lift (default card shadow) |
| `shadow-strong` | Hover state lift |
| `shadow-glow` | Gold glow around XP / achievement elements |
| `shadow-glow-teal` | Teal glow around primary focused elements |
| `shadow-glow-terracotta` | Terracotta glow on CTA hover |
| `shadow-arabic-luxury` | Page-level card with warm heritage tone |

---

### 8.6 Typography

#### Font Families

| Variable | Fonts | Use |
|---|---|---|
| `--font-logo` / `font-sans` | Poppins → Inter → system-ui | Logo, headings, nav |
| `--font-body` / `font-body` | Open Sans | Body text, descriptions |
| `font-display` | Montserrat | Marketing display text |
| `--font-arabic` / `font-arabic` | Cairo → Tajawal → Amiri | Any Arabic / RTL text `dir="rtl"` |

> Google Fonts loaded: **Playfair Display**, **Inter**, **Poppins**, **Scheherazade New**, **Amiri**

#### CSS Component Classes (from `design-system.css`)

| Class | Size / Weight | Use |
|---|---|---|
| `.text-display-1` | 6xl–8xl / 700 | Hero section main headline |
| `.text-display-2` | 5xl–7xl / 700 | Section hero headline |
| `.text-display-3` | 4xl–6xl / 700 | Large section headers |
| `.text-headline-1` | 3xl–5xl / 600 | Page titles |
| `.text-headline-2` | 2xl–4xl / 600 | Section headings |
| `.text-headline-3` | xl–3xl / 600 | Card/widget headings |
| `.text-body-large` | lg / relaxed | Feature descriptions |
| `.text-body` | base / relaxed | Default body text |
| `.text-body-small` | sm / normal | Meta text, timestamps |
| `.text-caption` | xs / uppercase | Tags, pill labels |
| `.text-arabic` | 1.125rem / RTL | Arabic script inline |
| `.text-arabic-display` | display / RTL bold | Arabic headings |

#### HTML Heading Scale

| Tag | Size | Weight |
|---|---|---|
| `h1` | 2.25rem (4xl) | 700 |
| `h2` | 1.875rem (3xl) | 600 |
| `h3` | 1.5rem (2xl) | 600 |
| `h4` | 1.25rem (xl) | 500 |
| `h5` | 1.125rem (lg) | 500 |
| `h6` | 1rem (base) | 500 |

---

### 8.7 CSS Architecture

```
src/
├── index.css                  ← Root: imports design-system + page-specific CSS; sets CSS custom props
└── styles/
    ├── design-system.css      ← Tailwind base layers + all component classes (@layer base/components/utilities)
    ├── marketing-pages.css    ← Landing page, Pricing, About — heavy gradients & animations
    ├── arabic-text.css        ← RTL helpers, Scheherazade/Amiri font rules
    ├── AIChatInstancePage.css ← AI Chat page layout (fixed-height chat pane, scroll lock)
    ├── AICoursesPage.css      ← AI Courses page card grid
    └── widgets.css            ← Reusable widget styles (TierBadge, WeeklySprintWidget, etc.)
```

> **Strategy:** Global tokens live in `design-system.css` as CSS custom properties (`--primary-500`, etc.) consumed via Tailwind's `rgb(var(...))` pattern. Page-specific layouts stay in their own `.css` file to avoid global bleed.

#### Button System (from `design-system.css`)

| Class | Style | Use |
|---|---|---|
| `.btn .btn-primary` | Teal gradient, white text, shadow-lg | Main CTA (Book Session, Send, Enroll) |
| `.btn .btn-secondary` | White + teal border, teal text | Secondary actions |
| `.btn .btn-ghost` | Transparent, teal on hover | Nav links, icon buttons |
| `.btn .btn-danger` | Red gradient | Delete / destructive actions |
| `.btn-xs` `.btn-sm` `.btn-md` `.btn-lg` | Size variants | — |

#### Breakpoints

| Name | Min Width | Device |
|---|---|---|
| `xs` | 475px | Large phone |
| `sm` | 640px | Small tablet |
| `md` | 768px | Tablet |
| `lg` | 1024px | Laptop |
| `xl` | 1280px | Desktop |
| `2xl` | 1536px | Wide desktop |
| `3xl` | 1920px | Ultra-wide |
| `mobile-s/m/l` | 320/375/425px | Device-specific mobile |

Additional media feature breakpoints: `portrait`, `landscape`, `touch`, `no-touch`, `motion-safe`, `motion-reduce`, `high-contrast`, `print`.

---

### 8.8 Animations

All animations are registered in the Tailwind config under `animation` / `keyframes`. Use via Tailwind utilities (`animate-*`).

| Class | Duration | Effect | Typical Use |
|---|---|---|---|
| `animate-fade-in` | 0.5s | Opacity 0 → 1 | Page-load reveals |
| `animate-fade-in-up` | 0.6s | Fade + slide up 30px | Card entrances |
| `animate-fade-in-down` | 0.6s | Fade + slide down | Dropdown menus |
| `animate-slide-up/down/left/right` | 0.5s | Full-side slide | Mobile panels, bottom sheets |
| `animate-scale-in` | 0.3s | Scale 0.9 → 1 + fade | Modal / dialog entrance |
| `animate-bounce-slow` | 2s ∞ | Slow bounce | Notification dots |
| `animate-pulse-slow` | 3s ∞ | Opacity pulse | Skeleton loaders, status indicators |
| `animate-wiggle` | 1s ∞ | ±3° rotation | Error shake, attention callouts |
| `animate-gradient` | 3s ∞ | Background position shift | Hero gradient backgrounds |
| `animate-float` | 3s ∞ | Y ±20px sine wave | Feature illustration cards |
| `animate-glow` | 2s ∞ alternate | Box-shadow gold pulse | XP badges, achievement unlocks |

> Framer Motion is available for complex orchestrated animations (page transitions, stagger children). Import from `framer-motion`.

---

## 9. SETUP & DEPLOYMENT

### 9.1 Prerequisites

- Python 3.11+
- Node.js 18+
- Redis (for Celery)

### 9.2 Backend Setup

```bash
cd learnARABIC/backend

# 1. Create virtual environment
python -m venv venv
venv\Scripts\activate      # Windows
# source venv/bin/activate  # Linux/Mac

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure environment
cp .env.example .env
# Edit .env with your keys (see 9.3)

# 4. Run migrations
python manage.py migrate

# 5. Create superuser
python manage.py createsuperuser

# 6. Start development server
python manage.py runserver
```

### 9.3 Required Environment Variables (backend/.env)

```env
SECRET_KEY=your-django-secret-key
DEBUG=True

# AI API Keys
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...

# Redis (required for Celery)
REDIS_URL=redis://localhost:6379/0

# Payments
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_HOST_USER=your@email.com
EMAIL_HOST_PASSWORD=your-app-password
```

### 9.4 Frontend Setup

```bash
cd learnARABIC/frontend

# Install dependencies
npm install

# Start development server (proxies to localhost:8000)
npm start
```

### 9.5 Running Celery

```bash
cd learnARABIC/backend

# Start worker
celery -A learnarabic worker -l info

# Start beat scheduler (for daily tasks)
celery -A learnarabic beat -l info
```

### 9.6 Production Considerations

- Switch database to PostgreSQL (update `DATABASES` in settings.py)
- Set `DEBUG=False` and configure `ALLOWED_HOSTS`
- Use Gunicorn + Nginx as WSGI server
- Store static/media on S3 (configure `DEFAULT_FILE_STORAGE`)
- Use environment-specific settings or `django-environ`
- Enable HTTPS and update CORS origins
- Set `SECURE_SSL_REDIRECT=True` and other security settings

---

## 10. ADMIN PANEL GUIDE

### 10.1 Access

URL: `http://localhost:8000/admin/`
Credentials: Superuser account created during setup.

### 10.2 Key Admin Sections

#### Users & Notifications
- **Users** — Create/edit all user accounts. Use list filters to find students vs LPs. XP shown with color coding.
- **Notifications** — Bulk "mark as read" action available.

#### Tutoring Management
- **Dialects** — Add/edit dialects (code must be unique). Shows learner count.
- **Bundles** — Configure session packages. `is_free_trial=True` limits to one per user.
- **Student Bundles** — View all purchases, remaining sessions, expiry status (color coded red/green).
- **User Dialects** — All student dialect enrollments with level and XP.
- **LP Profiles** — Language Partner profiles, availability, ratings.
- **Sessions** — Full session history with date hierarchy filter. "Mark completed" bulk action.
- **Transactions** — All payment records.
- **Session Reviews** — Student ↔ LP ratings.

#### AI Features Management
- **Student Analytics** — Performance scores, learning pace, AI analysis reports.
- **AI Chat Instances** — All AI chat sessions with message count and status.
- **AI Chat Messages** — Individual messages (for moderation if needed).
- **AI Sessions** — Voice/video AI interview sessions.
- **Session Feedback Logs** — Scores from the post-session AI feedback pipeline.
- **Daily Dashboard Advice** — Today's AI-generated advice cards.
- **AI Response Cache** *(v2)* — Pre-computed responses. Shows hit count and expiry. Read-only view.
- **Daily Challenges** *(v2)* — Weekly batch-generated challenges per dialect × level × date.
- **Challenge Attempts** *(v2)* — Student submissions; shows correctness and XP earned.
- **Weakness Flashcards** *(v2)* — SM-2 scheduling state per card; shows next_review_at and is_mastered.
- **AI Call Logs** *(v2)* ⚠️ **READ-ONLY** — Append-only cost log. 200 entries per page. Date hierarchy filter. Admin cannot add, change, or delete entries.
- **AI Prompt Templates** *(v3)* — Admin-editable prompts with A/B variant support. Key + variant must be unique. Toggle `is_active` to switch variants without code deploys.

#### Subscriptions & Credits
- **Subscription Plans** — Configure plan tiers (free/basic/premium/pro).
- **User Subscriptions** — Active subscriptions per user.
- **Credit Balances** — Color-coded: green (≥1 credit), orange (>0), red (0 credits).
- **Credit Ledger** ⚠️ **READ-ONLY** — Full immutable transaction history. Do NOT edit via admin.
- **Bundle Chat Rooms** — Subscription-gated group chat rooms.

#### Courses
- **Courses** — Manual course catalog.
- **AI Courses** — AI-generated personalized courses per student.

### 10.3 Important Admin Rules

> 1. **Never manually edit the Credit Ledger.** Always use `credit_service.py` functions.
> 2. **Never delete a StudentBundle that has been used** — archive or set remaining_session=0 instead.
> 3. **Session Reviews cannot be modified** — they are immutable user ratings.
> 4. **AI Analysis Reports** are read-only in the admin — they're generated by the daily Celery task.
> 5. **AI Call Logs** are read-only — they are append-only cost records. Never edit or delete entries.

---

## APPENDIX: XP & Rank System

| Rank | XP Required | Emoji |
|---|---|---|
| Newcomer | 0 | 🌱 |
| Explorer | 100 | 🗺️ |
| Apprentice | 300 | 📚 |
| Conversationalist | 700 | 💬 |
| Advanced Learner | 1500 | 🎓 |
| Fluent | 3000 | ⭐ |
| Expert | 6000 | 🏆 |
| Master | 12000 | 👑 |

XP is awarded when a session is marked `completed`. Amount is stored in `Session.xp_awarded`.

---

*Document updated: April 2026 | Lahja Platform v3.2 — AI Architecture v3 (3-tier router, Daily Loop, SM-2 flashcards, precomputed cache, 7-Day Sprint Plan, LP Pre-Session Brief, Login Cache Warm-Up, AIPromptTemplate A/B) | Frontend Phase 8: DailyLoopPage, sessionsSlice, authSlice thunks, FlashcardComponent, ChallengeCard, /daily-loop route | Design System: Modern Heritage Palette §8.5–8.8*
