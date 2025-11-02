# Authentication Flow Diagram

## 🔄 Complete Sign In & Sign Up Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER JOURNEY                             │
└─────────────────────────────────────────────────────────────────┘

1. USER VISITS WEBSITE
   ↓
   http://localhost:3000
   ↓
   [Home Page - ArabicPro Landing]
   - Hero section
   - Features
   - Call to Action buttons


2. USER WANTS TO SIGN UP
   ↓
   Click "Get Started" or "Sign Up"
   ↓
   http://localhost:3000/register
   ↓
   ┌──────────────────────────────────────────────────┐
   │  SIGN UP PAGE                                    │
   │                                                  │
   │  Left Side:              Right Side:            │
   │  ┌────────────────┐      ┌─────────────────┐   │
   │  │ ArabicPro Logo │      │ Benefits Panel   │   │
   │  │                │      │ - Features       │   │
   │  │ Form:          │      │ - Statistics     │   │
   │  │ • First Name   │      │ - Social Proof   │   │
   │  │ • Last Name    │      │                  │   │
   │  │ • Email        │      │ 50K+ Learners    │   │
   │  │ • Password     │      │ 200+ Tutors      │   │
   │  │ • Confirm Pass │      │ 4.9★ Rating      │   │
   │  │ • Role (Cards) │      │                  │   │
   │  │   🎓 Student   │      │                  │   │
   │  │   👨‍🏫 Tutor    │      │                  │   │
   │  │ ☑ Terms        │      │                  │   │
   │  │                │      │                  │   │
   │  │ [Create Acc]   │      │                  │   │
   │  │                │      │                  │   │
   │  │ Already have   │      │                  │   │
   │  │ account?       │      │                  │   │
   │  │ → Sign in      │      │                  │   │
   │  └────────────────┘      └─────────────────┘   │
   └──────────────────────────────────────────────────┘
   ↓
   USER FILLS FORM & SUBMITS
   ↓
   ┌────────────────────────────────────────┐
   │ FRONTEND (React)                       │
   │ RegisterPage.tsx                       │
   │                                        │
   │ 1. Validate form data                  │
   │    - Check all fields filled           │
   │    - Passwords match                   │
   │    - Password min 8 chars              │
   │                                        │
   │ 2. Make API call:                      │
   │    POST /api/auth/register/            │
   │    Body: {                             │
   │      email, first_name,                │
   │      last_name, password,              │
   │      password_confirm                  │
   │    }                                   │
   └────────────────────────────────────────┘
   ↓
   HTTP REQUEST
   ↓
   ┌────────────────────────────────────────┐
   │ BACKEND (Django)                       │
   │ http://localhost:8000                  │
   │                                        │
   │ apps/authentication/views.py           │
   │ RegisterView.post()                    │
   │                                        │
   │ 1. Validate data                       │
   │ 2. Check passwords match               │
   │ 3. Create user in database             │
   │ 4. Hash password                       │
   │ 5. Generate JWT tokens                 │
   │    - Access token (15 min)             │
   │    - Refresh token (7 days)            │
   │ 6. Return response                     │
   └────────────────────────────────────────┘
   ↓
   HTTP RESPONSE (201 Created)
   {
     "access": "eyJ0eXAiOi...",
     "refresh": "eyJ0eXAiOi...",
     "user": {
       "id": 1,
       "email": "test@example.com",
       "first_name": "Test",
       "last_name": "User"
     },
     "message": "User registered successfully"
   }
   ↓
   ┌────────────────────────────────────────┐
   │ FRONTEND RECEIVES RESPONSE             │
   │                                        │
   │ 1. Store tokens in localStorage        │
   │    - access_token                      │
   │    - refresh_token                     │
   │                                        │
   │ 2. Update AuthContext                  │
   │    - isAuthenticated = true            │
   │    - user = response.user              │
   │                                        │
   │ 3. Show success message                │
   │                                        │
   │ 4. Redirect to home page               │
   │    navigate('/')                       │
   └────────────────────────────────────────┘
   ↓
   USER IS NOW LOGGED IN!


3. USER WANTS TO SIGN IN
   ↓
   Click "Sign In" button
   ↓
   http://localhost:3000/login
   ↓
   ┌──────────────────────────────────────────────────┐
   │  SIGN IN PAGE                                    │
   │                                                  │
   │  Left Side:              Right Side:            │
   │  ┌────────────────┐      ┌─────────────────┐   │
   │  │ ArabicPro Logo │      │ Benefits Panel   │   │
   │  │                │      │                  │   │
   │  │ Form:          │      │ Master Arabic    │   │
   │  │ 📧 Email       │      │ The Pro Way      │   │
   │  │ 🔒 Password    │      │                  │   │
   │  │                │      │ ✓ AI Learning    │   │
   │  │ ☑ Remember me  │      │ ✓ Native Tutors  │   │
   │  │                │      │ ✓ Progress Track │   │
   │  │ Forgot pass?   │      │                  │   │
   │  │                │      │ ⭐ 4.9/5 Rating  │   │
   │  │ [Sign In]      │      │ "Unbeatable!"    │   │
   │  │                │      │ - Sarah M.       │   │
   │  │ Don't have     │      │                  │   │
   │  │ account?       │      │                  │   │
   │  │ → Create free  │      │                  │   │
   │  └────────────────┘      └─────────────────┘   │
   └──────────────────────────────────────────────────┘
   ↓
   USER ENTERS CREDENTIALS & SUBMITS
   ↓
   ┌────────────────────────────────────────┐
   │ FRONTEND (React)                       │
   │ LoginPage.tsx                          │
   │                                        │
   │ 1. Make API call:                      │
   │    POST /api/auth/login/               │
   │    Body: {                             │
   │      email: "test@example.com",        │
   │      password: "testpass123"           │
   │    }                                   │
   └────────────────────────────────────────┘
   ↓
   HTTP REQUEST
   ↓
   ┌────────────────────────────────────────┐
   │ BACKEND (Django)                       │
   │                                        │
   │ apps/authentication/views.py           │
   │ LoginView.post()                       │
   │                                        │
   │ 1. Find user by email                  │
   │ 2. Check password hash                 │
   │ 3. If valid:                           │
   │    - Generate JWT tokens               │
   │    - Return user data                  │
   │ 4. If invalid:                         │
   │    - Return 401 error                  │
   └────────────────────────────────────────┘
   ↓
   HTTP RESPONSE (200 OK)
   {
     "access": "eyJ0eXAiOi...",
     "refresh": "eyJ0eXAiOi...",
     "user": { ... }
   }
   ↓
   ┌────────────────────────────────────────┐
   │ FRONTEND RECEIVES RESPONSE             │
   │                                        │
   │ 1. Store tokens in localStorage        │
   │ 2. Update AuthContext                  │
   │ 3. Redirect to home                    │
   └────────────────────────────────────────┘
   ↓
   USER IS NOW LOGGED IN!


4. USER NAVIGATES TO PROTECTED PAGE
   ↓
   Click "Dashboard" or "Courses"
   ↓
   ┌────────────────────────────────────────┐
   │ FRONTEND CHECKS AUTHENTICATION         │
   │                                        │
   │ ProtectedRoute Component:              │
   │ if (!isAuthenticated) {                │
   │   return <Navigate to="/login" />      │
   │ }                                      │
   │                                        │
   │ Every API call includes:               │
   │ Authorization: Bearer {access_token}   │
   └────────────────────────────────────────┘
   ↓
   ┌────────────────────────────────────────┐
   │ BACKEND VALIDATES TOKEN                │
   │                                        │
   │ JWT Authentication:                    │
   │ 1. Decode token                        │
   │ 2. Check expiration                    │
   │ 3. Verify signature                    │
   │ 4. Load user from database             │
   │                                        │
   │ If valid: Process request              │
   │ If expired: Return 401                 │
   └────────────────────────────────────────┘
   ↓
   If token expired, use refresh token:
   ↓
   POST /api/auth/refresh/
   Body: { "refresh": "..." }
   ↓
   Get new access token
   ↓
   Retry original request


5. USER LOGS OUT
   ↓
   Click "Logout" button
   ↓
   ┌────────────────────────────────────────┐
   │ FRONTEND                               │
   │                                        │
   │ 1. Call logout API (optional)          │
   │    POST /api/auth/logout/              │
   │                                        │
   │ 2. Clear localStorage                  │
   │    - Remove access_token               │
   │    - Remove refresh_token              │
   │                                        │
   │ 3. Update AuthContext                  │
   │    - isAuthenticated = false           │
   │    - user = null                       │
   │                                        │
   │ 4. Redirect to home                    │
   └────────────────────────────────────────┘
   ↓
   USER IS LOGGED OUT
```

---

## 🗄️ Database Flow

```
USER REGISTRATION
─────────────────

1. User fills form on frontend
   ↓
2. POST /api/auth/register/
   ↓
3. Backend creates record in database:

   ┌─────────────────────────────────────┐
   │ Database: db.sqlite3                │
   │ Table: users_customuser             │
   │                                     │
   │ INSERT INTO users_customuser (      │
   │   email = 'test@example.com',       │
   │   first_name = 'Test',              │
   │   last_name = 'User',               │
   │   password = 'pbkdf2_sha256$...',   │ (hashed)
   │   role = 'student',                 │
   │   is_active = true,                 │
   │   date_joined = NOW()               │
   │ )                                   │
   └─────────────────────────────────────┘
   ↓
4. Return user data to frontend
```

---

## 🔐 Token Flow

```
ACCESS TOKEN LIFECYCLE
──────────────────────

1. User logs in
   ↓
2. Backend generates tokens:
   - Access Token (expires in 15 min)
   - Refresh Token (expires in 7 days)
   ↓
3. Frontend stores in localStorage
   ↓
4. All API requests include:
   Authorization: Bearer {access_token}
   ↓
5. When access token expires:
   - Use refresh token to get new access token
   - POST /api/auth/refresh/
   ↓
6. When refresh token expires:
   - User must log in again
```

---

## 📊 Component Architecture

```
Frontend Structure
──────────────────

src/
├── pages/
│   └── Auth/
│       ├── LoginPage.tsx         (Sign In UI)
│       └── RegisterPage.tsx      (Sign Up UI)
│
├── contexts/
│   └── AuthContext.tsx           (Auth state management)
│
├── services/
│   ├── api.ts                    (API configuration)
│   └── authService.ts            (Auth API calls)
│
└── App.tsx                       (Routes)
    ├── /login → LoginPage
    ├── /register → RegisterPage
    └── Protected routes (require auth)


Backend Structure
─────────────────

backend/
├── apps/
│   ├── authentication/
│   │   ├── views.py              (LoginView, RegisterView)
│   │   └── urls.py               (Auth routes)
│   │
│   └── users/
│       └── models.py             (CustomUser model)
│
└── learnarabic/
    ├── settings.py               (JWT config, CORS)
    └── urls.py                   (Main routes)
```

---

This is the complete flow of how users sign up and sign in to your ArabicPro application! 🚀
