# API Documentation

## LearnArabic.AI REST API

This document provides comprehensive information about the LearnArabic.AI REST API endpoints.

**Base URL:** `http://localhost:8000/api` (Development)

**Authentication:** JWT Bearer tokens

**Content Type:** `application/json`

## 🔐 Authentication

### Register User

```
POST /auth/register/
```

**Request Body:**

```json
{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "native_language": "English"
}
```

**Response:**

```json
{
  "user": {
    "id": 1,
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "arabic_level": "A1",
    "role": "student"
  },
  "tokens": {
    "access": "eyJ0eXAiOiJKV1Q...",
    "refresh": "eyJ0eXAiOiJKV1Q..."
  }
}
```

### Login

```
POST /auth/login/
```

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

### Refresh Token

```
POST /auth/refresh/
```

**Request Body:**

```json
{
  "refresh": "eyJ0eXAiOiJKV1Q..."
}
```

### Social Authentication

```
POST /auth/google/
POST /auth/facebook/
```

## 👤 User Management

### Get User Profile

```
GET /users/profile/
Authorization: Bearer {token}
```

### Update Profile

```
PATCH /users/profile/
Authorization: Bearer {token}
```

**Request Body:**

```json
{
  "first_name": "John",
  "last_name": "Doe",
  "arabic_level": "A2",
  "learning_goals": "I want to speak conversational Arabic"
}
```

### Upload Avatar

```
POST /users/avatar/
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

## 📚 Courses

### List Courses

```
GET /courses/
```

**Query Parameters:**

- `level`: Filter by Arabic level (A1, A2, B1, B2, C1, C2)
- `category`: Filter by category
- `search`: Search in course titles/descriptions

**Response:**

```json
{
  "count": 25,
  "next": "http://localhost:8000/api/courses/?page=2",
  "previous": null,
  "results": [
    {
      "id": 1,
      "title": "Arabic Alphabet Mastery",
      "description": "Learn to read and write Arabic letters",
      "level": "A1",
      "category": "basics",
      "thumbnail": "http://example.com/thumbnail.jpg",
      "duration_minutes": 120,
      "lesson_count": 10,
      "enrollment_count": 1250,
      "rating": 4.8,
      "is_free": true,
      "price": null
    }
  ]
}
```

### Get Course Details

```
GET /courses/{id}/
Authorization: Bearer {token}
```

### Enroll in Course

```
POST /courses/{id}/enroll/
Authorization: Bearer {token}
```

### Get Course Progress

```
GET /courses/{id}/progress/
Authorization: Bearer {token}
```

## 🎓 Lessons

### List Course Lessons

```
GET /courses/{course_id}/lessons/
Authorization: Bearer {token}
```

### Get Lesson Details

```
GET /courses/{course_id}/lessons/{lesson_id}/
Authorization: Bearer {token}
```

### Mark Lesson Complete

```
POST /courses/{course_id}/lessons/{lesson_id}/complete/
Authorization: Bearer {token}
```

### Submit Quiz Answer

```
POST /courses/{course_id}/lessons/{lesson_id}/quiz/
Authorization: Bearer {token}
```

**Request Body:**

```json
{
  "question_id": 1,
  "selected_answer": "option_b",
  "time_spent": 15
}
```

## 🤖 AI Features

### AI Chatbot Conversation

```
POST /ai/chat/
Authorization: Bearer {token}
```

**Request Body:**

```json
{
  "message": "مرحبا، كيف حالك؟",
  "conversation_id": "uuid-string-optional",
  "language": "arabic"
}
```

**Response:**

```json
{
  "response": "مرحبا! أنا بخير، شكراً. كيف يمكنني مساعدتك اليوم؟",
  "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
  "translation": "Hello! I'm fine, thank you. How can I help you today?",
  "grammar_notes": [],
  "vocabulary": [
    {
      "word": "مرحبا",
      "translation": "Hello",
      "pronunciation": "mar-ha-ban"
    }
  ]
}
```

### Pronunciation Analysis

```
POST /ai/pronunciation/
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

**Request Body:**

```
audio: [audio file]
text: "مرحبا"
```

**Response:**

```json
{
  "score": 85,
  "feedback": "Good pronunciation overall. Pay attention to the 'ح' sound.",
  "word_scores": [
    {
      "word": "مرحبا",
      "score": 85,
      "issues": ["ح sound needs improvement"]
    }
  ],
  "audio_url": "http://example.com/corrected-audio.mp3"
}
```

### Grammar Check

```
POST /ai/grammar/
Authorization: Bearer {token}
```

**Request Body:**

```json
{
  "text": "انا اريد ان اتعلم العربية",
  "correction_level": "detailed"
}
```

**Response:**

```json
{
  "corrected_text": "أنا أريد أن أتعلم العربية",
  "corrections": [
    {
      "original": "انا",
      "corrected": "أنا",
      "type": "hamza",
      "explanation": "Personal pronoun 'I' requires hamza above alif"
    }
  ],
  "grammar_score": 75
}
```

## 👨‍🏫 Tutoring

### List Available Tutors

```
GET /tutoring/tutors/
```

**Query Parameters:**

- `specialization`: Filter by specialization
- `min_rating`: Minimum rating filter
- `max_price`: Maximum hourly rate
- `availability`: Available on specific day/time

### Get Tutor Details

```
GET /tutoring/tutors/{id}/
```

### Book Session

```
POST /tutoring/sessions/
Authorization: Bearer {token}
```

**Request Body:**

```json
{
  "tutor_id": 5,
  "date": "2024-01-15",
  "start_time": "14:00:00",
  "duration_minutes": 60,
  "topic": "Conversational practice",
  "notes": "Focus on pronunciation"
}
```

### Get User Sessions

```
GET /tutoring/sessions/
Authorization: Bearer {token}
```

### Join Session (Zoom Integration)

```
GET /tutoring/sessions/{id}/join/
Authorization: Bearer {token}
```

## 💳 Subscriptions

### List Subscription Plans

```
GET /subscriptions/plans/
```

### Get Current Subscription

```
GET /subscriptions/current/
Authorization: Bearer {token}
```

### Create Subscription (Stripe)

```
POST /subscriptions/create/
Authorization: Bearer {token}
```

**Request Body:**

```json
{
  "plan_id": "premium_monthly",
  "payment_method_id": "pm_1234567890"
}
```

### Cancel Subscription

```
POST /subscriptions/cancel/
Authorization: Bearer {token}
```

## 📊 Progress & Analytics

### Get Learning Progress

```
GET /progress/overview/
Authorization: Bearer {token}
```

**Response:**

```json
{
  "overall_progress": 65,
  "current_level": "A2",
  "skills": {
    "listening": 70,
    "speaking": 60,
    "reading": 75,
    "writing": 55,
    "grammar": 68,
    "vocabulary": 72
  },
  "stats": {
    "total_xp": 2450,
    "current_streak": 7,
    "lessons_completed": 45,
    "study_time_minutes": 1200
  }
}
```

### Get XP History

```
GET /progress/xp-history/
Authorization: Bearer {token}
```

### Get Achievements

```
GET /progress/achievements/
Authorization: Bearer {token}
```

## 🏆 Certificates

### List User Certificates

```
GET /certificates/
Authorization: Bearer {token}
```

### Generate Certificate

```
POST /certificates/generate/
Authorization: Bearer {token}
```

**Request Body:**

```json
{
  "course_id": 1,
  "completion_date": "2024-01-15"
}
```

### Download Certificate PDF

```
GET /certificates/{id}/download/
Authorization: Bearer {token}
```

## 🔧 Admin Endpoints

### User Management

```
GET /admin/users/                    # List all users
GET /admin/users/{id}/              # Get user details
PATCH /admin/users/{id}/            # Update user
DELETE /admin/users/{id}/           # Deactivate user
```

### Course Management

```
GET /admin/courses/                 # List all courses
POST /admin/courses/                # Create course
PATCH /admin/courses/{id}/          # Update course
DELETE /admin/courses/{id}/         # Delete course
```

### Analytics

```
GET /admin/analytics/overview/      # Platform overview
GET /admin/analytics/users/         # User analytics
GET /admin/analytics/revenue/       # Revenue analytics
GET /admin/analytics/ai-usage/      # AI feature usage
```

## 📡 WebSocket Endpoints

### AI Chat (Real-time)

```
WS /ws/ai-chat/{conversation_id}/
```

### Live Tutoring Sessions

```
WS /ws/tutoring/{session_id}/
```

## ⚠️ Error Responses

### Standard Error Format

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "email": ["This field is required."],
      "password": ["Password must be at least 8 characters."]
    }
  }
}
```

### Common Error Codes

- `AUTHENTICATION_FAILED` (401)
- `PERMISSION_DENIED` (403)
- `NOT_FOUND` (404)
- `VALIDATION_ERROR` (400)
- `RATE_LIMIT_EXCEEDED` (429)
- `SUBSCRIPTION_REQUIRED` (402)
- `INTERNAL_SERVER_ERROR` (500)

## 🚀 Rate Limiting

- **Anonymous users**: 100 requests/hour
- **Authenticated users**: 1000 requests/hour
- **AI endpoints**: 50 requests/hour
- **Payment endpoints**: 10 requests/minute

## 📝 Request/Response Examples

### Complete User Registration Flow

```bash
# 1. Register user
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Ahmed",
    "last_name": "Ali",
    "email": "ahmed@example.com",
    "password": "securepass123",
    "native_language": "English"
  }'

# 2. Take placement test
curl -X POST http://localhost:8000/api/ai/placement-test/ \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "answers": [
      {"question_id": 1, "answer": "option_a"},
      {"question_id": 2, "answer": "option_c"}
    ]
  }'

# 3. Enroll in recommended course
curl -X POST http://localhost:8000/api/courses/1/enroll/ \
  -H "Authorization: Bearer {token}"

# 4. Start first lesson
curl -X GET http://localhost:8000/api/courses/1/lessons/1/ \
  -H "Authorization: Bearer {token}"
```

## 🧪 Testing with Thunder Client

VS Code Thunder Client collections are available in:

```
.vscode/thunder-tests/
├── collections/
│   ├── auth.json
│   ├── courses.json
│   ├── ai-features.json
│   └── admin.json
└── environments/
    ├── development.json
    └── production.json
```

Import these collections to get started with API testing immediately!
