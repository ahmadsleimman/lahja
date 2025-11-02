# Backend Authentication Setup - Complete Guide

## 🔐 Authentication Endpoints Already Working!

Your backend authentication is **fully functional**. Here's how to use it:

## API Endpoints

### Base URL

```
http://localhost:8000/api/auth/
```

### Available Endpoints

#### 1. **Sign Up (Register)**

```http
POST /api/auth/register/
Content-Type: application/json

{
  "email": "user@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "password": "securepass123",
  "password_confirm": "securepass123"
}
```

**Response (201 Created):**

```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "date_joined": "2025-10-30T12:00:00Z"
  },
  "message": "User registered successfully"
}
```

#### 2. **Sign In (Login)**

```http
POST /api/auth/login/
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepass123"
}
```

**Response (200 OK):**

```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "date_joined": "2025-10-30T12:00:00Z"
  }
}
```

#### 3. **Refresh Token**

```http
POST /api/auth/refresh/
Content-Type: application/json

{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

**Response (200 OK):**

```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

#### 4. **Logout**

```http
POST /api/auth/logout/
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
Content-Type: application/json

{
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

#### 5. **Get User Profile**

```http
GET /api/auth/profile/
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
```

#### 6. **Update Profile**

```http
PATCH /api/auth/profile/
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
Content-Type: application/json

{
  "first_name": "Jane",
  "arabic_level": "intermediate",
  "timezone": "America/New_York"
}
```

#### 7. **Change Password**

```http
POST /api/auth/change-password/
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
Content-Type: application/json

{
  "old_password": "oldpass123",
  "new_password": "newpass456"
}
```

## Frontend Integration

### Your AuthContext Should Use These Endpoints

The frontend at `frontend/src/contexts/AuthContext.tsx` should be configured like this:

```typescript
const API_BASE = "http://localhost:8000/api/auth/";

// Register
const register = async (userData) => {
  const response = await fetch(`${API_BASE}register/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
  const data = await response.json();

  if (response.ok) {
    localStorage.setItem("access_token", data.access);
    localStorage.setItem("refresh_token", data.refresh);
    return true;
  }
  return false;
};

// Login
const login = async (email, password) => {
  const response = await fetch(`${API_BASE}login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json();

  if (response.ok) {
    localStorage.setItem("access_token", data.access);
    localStorage.setItem("refresh_token", data.refresh);
    return true;
  }
  return false;
};
```

## Testing the Backend

### Using curl:

**Register:**

```bash
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "first_name": "Test",
    "last_name": "User",
    "password": "testpass123",
    "password_confirm": "testpass123"
  }'
```

**Login:**

```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testpass123"
  }'
```

**Get Profile (with token):**

```bash
curl -X GET http://localhost:8000/api/auth/profile/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

## Starting the Backend Server

### Method 1: Using Django manage.py

```bash
cd backend
python manage.py runserver
```

### Method 2: Using VS Code Task

The task "Start Backend Server" is already configured in your workspace.

## Frontend Proxy Configuration

Your frontend should have a proxy configured in `package.json`:

```json
{
  "proxy": "http://localhost:8000"
}
```

Or create `frontend/src/setupProxy.js`:

```javascript
const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function (app) {
  app.use(
    "/api",
    createProxyMiddleware({
      target: "http://localhost:8000",
      changeOrigin: true,
    })
  );
};
```

## CORS Configuration

Your backend should have CORS enabled in `settings.py`:

```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

CORS_ALLOW_CREDENTIALS = True
```

## User Model Fields

The CustomUser model supports these fields:

- `email` (unique, required)
- `first_name`
- `last_name`
- `password`
- `role` (student/tutor/admin)
- `avatar`
- `arabic_level`
- `native_language`
- `learning_goals`
- `timezone`
- `language_preference`
- `notifications_enabled`
- `total_xp`
- `current_streak`
- `longest_streak`
- `lessons_completed`
- `is_verified`
- `is_active`
- `date_joined`
- `last_activity`

## Error Responses

**400 Bad Request:**

```json
{
  "email": ["This field is required."],
  "password": ["Passwords don't match"]
}
```

**401 Unauthorized:**

```json
{
  "error": "Invalid credentials"
}
```

## Security Features

- ✅ JWT Token Authentication
- ✅ Password hashing (Django's built-in)
- ✅ CSRF protection
- ✅ Token refresh mechanism
- ✅ Token blacklisting on logout
- ✅ Email validation
- ✅ Password minimum length (8 chars)
- ✅ AllowAny permission for register/login
- ✅ IsAuthenticated permission for protected routes

## Next Steps to Connect Frontend to Backend

1. **Start Backend Server:**

   ```bash
   cd backend
   python manage.py runserver
   ```

2. **Verify Backend is Running:**
   Open browser: http://localhost:8000/api/auth/login/

3. **Update Frontend API Config:**
   Check `frontend/src/services/api.ts` or similar

4. **Test Registration Flow:**

   - Open frontend: http://localhost:3000/register
   - Fill form and submit
   - Check browser DevTools Network tab
   - Should see POST to http://localhost:8000/api/auth/register/

5. **Test Login Flow:**
   - Open frontend: http://localhost:3000/login
   - Enter credentials
   - Should receive JWT tokens
   - User should be redirected to dashboard

## Troubleshooting

### Backend not starting?

```bash
cd backend
python manage.py migrate
python manage.py runserver
```

### CORS errors?

Add to `backend/learnarabic/settings.py`:

```python
INSTALLED_APPS += ['corsheaders']
MIDDLEWARE.insert(0, 'corsheaders.middleware.CorsMiddleware')
```

### Database errors?

```bash
cd backend
python manage.py makemigrations
python manage.py migrate
```

### Create test user?

```bash
cd backend
python manage.py createsuperuser
```

---

**Your authentication backend is ready to use!** 🚀

Just start the backend server and your sign-in/sign-up pages will work automatically.
