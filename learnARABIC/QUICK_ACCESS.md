# 🚀 Quick Access Guide - Sign In & Sign Up

## ✅ Both Servers Are Running!

### Backend (Django)

- **URL**: http://localhost:8000
- **Status**: ✅ Running
- **Auth API**: http://localhost:8000/api/auth/

### Frontend (React)

- **URL**: http://localhost:3000 (or check terminal for port)
- **Status**: ✅ Running

---

## 🔗 Access Your Sign In & Sign Up Pages

### Sign Up Page

**URL**: http://localhost:3000/register

**What you'll see:**

- Professional split-screen design
- Form: First Name, Last Name, Email, Password, Confirm Password
- Role selection (Student 🎓 or Tutor 👨‍🏫)
- Terms & Privacy checkbox
- "Create My Account" button
- Benefits panel on right side (desktop)

### Sign In Page

**URL**: http://localhost:3000/login

**What you'll see:**

- Professional split-screen design
- Form: Email, Password
- "Remember me" checkbox
- "Forgot password?" link
- "Sign In" button
- Benefits panel with testimonial on right side (desktop)

---

## 🧪 Test the Flow

### Create a New Account:

1. Go to: http://localhost:3000/register
2. Fill in:
   - First Name: `Test`
   - Last Name: `User`
   - Email: `test@example.com`
   - Password: `testpass123`
   - Confirm Password: `testpass123`
   - Role: Select Student or Tutor
   - Check "I agree to Terms"
3. Click "Create My Account"
4. You should be logged in and redirected to home

### Sign In with Existing Account:

1. Go to: http://localhost:3000/login
2. Enter:
   - Email: `test@example.com`
   - Password: `testpass123`
3. Optional: Check "Remember me"
4. Click "Sign In"
5. You should be logged in and redirected to home

---

## 🔍 How to Verify It's Working

### Check Browser DevTools (F12):

**Network Tab:**

- You should see POST request to `/api/auth/register/` or `/api/auth/login/`
- Status should be 200 or 201
- Response should contain `access`, `refresh`, and `user` data

**Console Tab:**

- No errors should appear
- You might see successful API calls logged

**Application Tab > Local Storage:**

- Should see `access_token` and `refresh_token` stored
- These are JWT tokens for authentication

### Check Backend Terminal:

You should see logs like:

```
[30/Oct/2025 20:44:15] "POST /api/auth/register/ HTTP/1.1" 201
[30/Oct/2025 20:44:20] "POST /api/auth/login/ HTTP/1.1" 200
```

---

## 📍 Navigation Links

From anywhere on the site, you can access:

**Top Navigation Bar:**

- "Sign In" button → Goes to login page
- "Get Started" button → Goes to register page

**Footer Links:**

- Login link
- Register link

**From Register Page:**

- "Already have an account? Sign in" link

**From Login Page:**

- "Don't have an account? Create free account" link

---

## 🎨 What the Pages Look Like

### Desktop View (≥ 1024px)

```
┌─────────────────┬─────────────────┐
│                 │                 │
│   FORM          │   BENEFITS      │
│   - Logo        │   - Features    │
│   - Inputs      │   - Stats       │
│   - Button      │   - Social      │
│                 │     Proof       │
└─────────────────┴─────────────────┘
```

### Mobile View (< 1024px)

```
┌─────────────────┐
│                 │
│   FORM ONLY     │
│   - Logo        │
│   - Inputs      │
│   - Button      │
│                 │
└─────────────────┘
```

---

## 🛠️ Backend API Details

### Register Endpoint

```http
POST http://localhost:8000/api/auth/register/

Body:
{
  "email": "test@example.com",
  "first_name": "Test",
  "last_name": "User",
  "password": "testpass123",
  "password_confirm": "testpass123"
}
```

### Login Endpoint

```http
POST http://localhost:8000/api/auth/login/

Body:
{
  "email": "test@example.com",
  "password": "testpass123"
}
```

### Response Format

```json
{
  "refresh": "eyJ0eXAiOiJKV1Qi...",
  "access": "eyJ0eXAiOiJKV1Qi...",
  "user": {
    "id": 1,
    "email": "test@example.com",
    "first_name": "Test",
    "last_name": "User",
    "date_joined": "2025-10-30T20:44:15Z"
  }
}
```

---

## 🎯 Quick Links

| Page      | URL                             | Description                        |
| --------- | ------------------------------- | ---------------------------------- |
| Home      | http://localhost:3000/          | Landing page with hero             |
| Sign Up   | http://localhost:3000/register  | Create new account                 |
| Sign In   | http://localhost:3000/login     | Login to existing account          |
| Pricing   | http://localhost:3000/pricing   | View pricing plans                 |
| Courses   | http://localhost:3000/courses   | Browse courses (requires login)    |
| Dashboard | http://localhost:3000/dashboard | Student dashboard (requires login) |
| Profile   | http://localhost:3000/profile   | User profile (requires login)      |

---

## 🐛 Troubleshooting

### Can't access the pages?

- Make sure frontend is running on port 3000 (check terminal)
- Try: http://localhost:3000/login or http://localhost:3000/register

### Form not submitting?

- Check backend is running: http://localhost:8000/api/auth/login/
- Open DevTools (F12) → Network tab to see the error
- Check Console tab for JavaScript errors

### Backend errors?

- Check backend terminal for error messages
- Try restarting: `Ctrl+C` then `python manage.py runserver`

### Database errors?

```bash
cd backend
python manage.py migrate
```

### CORS errors?

The backend should already be configured for CORS with frontend at localhost:3000

---

## 📝 Test Credentials

You can create a superuser for admin access:

```bash
cd backend
python manage.py createsuperuser
```

Then access admin at: http://localhost:8000/admin/

---

**Everything is set up and ready! Just navigate to the URLs above to use your sign-in and sign-up pages.** 🎉
