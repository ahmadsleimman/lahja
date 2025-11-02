# Project Structure Documentation

## Frontend Structure (`/frontend`)

### Source Directory (`/src`)
- `/components` - Reusable React components
  - `/booking` - Booking system components
    - `AvailabilityModal.tsx` - Modal for selecting time slots
    - `BookingCalendar.tsx` - Calendar view for booking sessions
    - `BookTutorModal.tsx` - Modal for selecting a tutor
    - `SessionBookingModal.tsx` - Modal for confirming session booking
  - `/common` - Shared UI components
    - `Modal.tsx` - Base modal component
    - `Spinner.tsx` - Loading spinner component
    - `index.ts` - Common components barrel file

- `/contexts` - React Context providers
  - `SiteContentContext.tsx` - Site content and localization

- `/pages` - Page components
  - `BookingPage.tsx` - Tutor booking page
  - `CoursesPage.tsx` - Course listing page
  - `HomePageComprehensive.tsx` - Main landing page
  - `LanguagePartnerDashboard.tsx` - Tutor dashboard
  - `StudentDashboard.tsx` - Student dashboard

- `/redux` - Redux state management
  - `/features` - Redux slices
    - `userSlice.ts` - User authentication and profile state

- `/services` - API and service integrations
  - `apiService.ts` - Base API service
  - `bookingApi.ts` - Booking system API integration
  - `bookingService.ts` - Booking business logic

- `/store` - Redux store configuration
  - `store.ts` - Main Redux store

- `/styles` - Styling files
  - `design-system.css` - Global styles and design tokens

- `/types` - TypeScript type definitions
  - `booking.ts` - Booking system types
  - `style.d.ts` - Style module declarations

## Backend Structure (`/backend`)

### Main Application (`/learnarabic`)
- `settings.py` - Django settings
- `urls.py` - Main URL configuration
- `wsgi.py` - WSGI application
- `asgi.py` - ASGI application

### Apps Directory (`/apps`)
- `/ai_features` - AI integration features
  - `chat_views.py` - AI chat functionality
  - `analytics_views.py` - Learning analytics
  
- `/authentication` - User authentication
  
- `/common` - Shared functionality
  - `models.py` - Common models
  - `api_urls.py` - API routing
  
- `/courses` - Course management
  
- `/progress` - Learning progress tracking
  
- `/subscriptions` - Subscription management
  
- `/tutoring` - Tutoring system
  - `models.py` - Tutoring models
  - `views.py` - Tutoring views
  - `urls.py` - Tutoring URLs

### Utils Directory (`/utils`)
- `api_responses.py` - API response helpers
- `booking_security.py` - Booking security utils
- `database_optimization.py` - DB optimization
- `middleware.py` - Custom middleware
- `models.py` - Utility models
- `monitoring.py` - System monitoring
- `security.py` - Security utilities

### Documentation (`/docs`)
- `API.md` - API documentation
- `DEVELOPMENT.md` - Development guide

### Static and Media
- `/static` - Static files
- `/media` - User uploaded content
  - `/avatars` - User profile pictures

### Configuration Files
- `requirements.txt` - Python dependencies
- `manage.py` - Django management script

## File Naming Conventions

### Frontend
- React Components: PascalCase (e.g., `BookingCalendar.tsx`)
- Utilities and Services: camelCase (e.g., `bookingService.ts`)
- Constants and Types: PascalCase (e.g., `TutorAvailabilitySlot`)
- CSS Modules: kebab-case (e.g., `design-system.css`)

### Backend
- Python Files: snake_case (e.g., `api_responses.py`)
- Django Apps: lowercase (e.g., `tutoring`)
- URL Patterns: kebab-case (e.g., `tutor-availability`)

## Key Entry Points

### Frontend
- Main Entry: `/frontend/src/index.tsx`
- App Component: `/frontend/src/App.tsx`
- Store Configuration: `/frontend/src/store/store.ts`
- Global Styles: `/frontend/src/styles/design-system.css`

### Backend
- Main Entry: `/backend/manage.py`
- Settings: `/backend/learnarabic/settings.py`
- Main URLs: `/backend/learnarabic/urls.py`
- WSGI Entry: `/backend/learnarabic/wsgi.py`

## Directory Structure Conventions

1. **Frontend Organization**
   - Feature-based component organization
   - Shared components in `/common`
   - Pages represent routes
   - Business logic in services
   - State management in Redux slices

2. **Backend Organization**
   - Django apps for major features
   - Shared utilities in `/utils`
   - Common models in `/common`
   - API views in respective apps

3. **Documentation**
   - API docs in `/docs`
   - Component documentation in component files
   - README files in major directories

## Important Notes

1. **Component Organization**
   - Keep related components together
   - Use index files for cleaner imports
   - Include component-specific types and tests

2. **State Management**
   - Use Redux for global state
   - Context for UI state
   - Local state for component-specific data

3. **API Integration**
   - RTK Query for data fetching
   - Typed API responses
   - Centralized error handling