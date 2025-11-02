# AI Development Instructions for LearnArabic.AI

This guide helps AI agents understand key patterns and workflows in the LearnArabic.AI codebase.

## Architecture Overview

- **Frontend**: React 18/TypeScript/Redux at `/frontend` - handles UI, state management, API integration
- **Backend**: Django/DRF at `/backend` - manages business logic, AI features, data persistence
- Key integration points:
  - AI services: `/backend/apps/ai_features/` - OpenAI (GPT-4, Whisper) integrations
  - Authentication: JWT-based, see `/backend/apps/authentication/`
  - Real-time features: WebSocket for chat at `/backend/apps/ai_features/chat_views.py`

## Core Development Workflows

### Setting Up Development Environment

1. Backend:

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
python manage.py migrate
```

2. Frontend:

```bash
cd frontend
npm install
```

### Key Development Commands

- Backend server: `python manage.py runserver` (port 8000)
- Frontend dev server: `npm start` (port 3000)
- Run backend tests: `python manage.py test`
- Run frontend tests: `npm test`
- Build frontend: `npm run build`

## Project-Specific Patterns

### 1. AI Feature Integration

- All AI interactions go through `/backend/apps/ai_features/ai_services.py`
- Use `AIAnalytics` models for tracking AI interactions
- Always implement rate limiting for AI endpoints
- Example:

```python
from apps.ai_features.ai_services import OpenAIService
from apps.ai_features.models import AIAnalytics

class AIChatView(APIView):
    def post(self, request):
        analytics = AIAnalytics.objects.create(
            user=request.user,
            feature_type='chat'
        )
        response = OpenAIService().get_chat_response(request.data['message'])
        analytics.save_response(response)
        return Response(response)
```

### 2. Frontend State Management

- Use Redux slices in `/frontend/src/redux/slices/`
- Implement RTK Query services for API calls
- Keep AI state separate from UI state
- Example:

```typescript
// /frontend/src/redux/slices/aiChat.ts
export const aiChatSlice = createSlice({
  name: "aiChat",
  initialState,
  reducers: {
    messageReceived: (state, action) => {
      state.messages.push(action.payload);
      state.analytics.totalInteractions++;
    },
  },
});
```

### 3. Error Handling

- Backend: Use custom exception handlers in `/backend/utils/api_responses.py`
- Frontend: Implement error boundaries for AI features
- Log AI service failures for monitoring

### 4. Testing Approach

- Backend: Focus on AI service integration tests
- Frontend: Test AI feature components in isolation
- Use mock responses for AI endpoints in tests

## Cross-Component Communication

1. **AI Service Events**:

- Emit analytics events from AI services
- Subscribe to events in relevant components
- Update UI based on AI processing state

2. **Real-time Updates**:

- WebSocket connections for chat features
- Progress tracking during AI operations
- Example: See `/frontend/src/services/websocket.ts`

## Common Practices

- Environment variables for AI credentials in `.env`
- Rate limiting on AI endpoints to control costs
- Error handling for AI service timeouts/failures
- Analytics tracking for all AI interactions

## Key Files for Common Tasks

1. **Adding AI Features**:

- Service: `/backend/apps/ai_features/ai_services.py`
- Model: `/backend/apps/ai_features/models.py`
- Frontend: `/frontend/src/components/ai/`

2. **User Management**:

- Authentication: `/backend/apps/authentication/`
- Profiles: `/backend/apps/users/models.py`

3. **Course Management**:

- Models: `/backend/apps/courses/models.py`
- Views: `/backend/apps/courses/views.py`

## Security & Performance Guidelines

- Validate all AI inputs server-side
- Cache expensive AI operations in Redis
- Rate limit by user/feature
- Monitor AI usage analytics
- Implement request timeouts
