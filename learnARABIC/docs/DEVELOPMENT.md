# Development Setup Guide

## 🚀 Quick Start for LearnArabic.AI

This guide will help you set up the full-stack development environment for LearnArabic.AI.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.9+** - [Download](https://www.python.org/downloads/)
- **Node.js 18+** - [Download](https://nodejs.org/)
- **PostgreSQL 13+** - [Download](https://www.postgresql.org/download/)
- **Redis** - [Download](https://redis.io/download) or use Docker
- **Git** - [Download](https://git-scm.com/downloads)

### Optional but Recommended:

- **Docker & Docker Compose** - [Download](https://www.docker.com/get-started)
- **PostgreSQL GUI** (pgAdmin, TablePlus, etc.)
- **Redis GUI** (RedisInsight, Another Redis Desktop Manager)

## 🔧 Environment Setup

### 1. Clone and Navigate

```bash
git clone <your-repository-url>
cd learnARABIC
```

### 2. Backend Setup (Django)

#### Create Virtual Environment

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

#### Install Dependencies

```bash
pip install -r requirements.txt
```

#### Environment Variables

```bash
# Copy the example file
cp ../.env.example .env

# Edit .env with your configuration:
# - Add your OpenAI API key
# - Configure database credentials
# - Add Stripe/PayPal keys
# - Set other API keys
```

#### Database Setup

```bash
# Create PostgreSQL database
createdb learnarabic_db

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Load sample data (optional)
python manage.py loaddata fixtures/sample_data.json
```

### 3. Frontend Setup (React)

```bash
cd ../frontend
npm install

# Create environment file
cp ../.env.example .env.local
```

#### Frontend Environment Variables

Create `frontend/.env` with the following variables:

```env
# Backend API URL — set this to the URL of your Django backend
REACT_APP_API_URL=http://localhost:8000

# Note: If you migrate this project to Vite, use:
# VITE_API_URL=http://localhost:8000

PORT=3000

# Stripe (test mode key)
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Google OAuth Client ID
REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id

# Facebook OAuth App ID
REACT_APP_FACEBOOK_APP_ID=your_facebook_app_id
```

> **`REACT_APP_API_URL`** (or **`VITE_API_URL`** for Vite projects): Set this to the base URL of your Django backend — e.g. `http://localhost:8000` for local development or your deployed API URL for production.

### 4. Redis Setup

#### Option A: Docker (Recommended)

```bash
docker run -d --name redis-learnarabic -p 6379:6379 redis:7-alpine
```

#### Option B: Local Installation

- Follow Redis installation guide for your OS
- Default configuration should work for development

## 🏃‍♂️ Running the Application

### Method 1: Individual Services

#### Terminal 1 - Backend

```bash
cd backend
python manage.py runserver 0.0.0.0:8000
```

#### Terminal 2 - Frontend

```bash
cd frontend
npm start
```

#### Terminal 3 - Redis (if not using Docker)

```bash
redis-server
```

### Method 2: Docker Compose (All Services)

```bash
# Start all services
docker-compose up --build

# Run in background
docker-compose up -d --build

# Stop all services
docker-compose down
```

## 📱 Access Points

After starting the services:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/api/docs/
- **Django Admin**: http://localhost:8000/admin/
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

## 🧪 Testing

### Backend Tests

```bash
cd backend
python manage.py test

# With coverage
pip install coverage
coverage run manage.py test
coverage html
```

### Frontend Tests

```bash
cd frontend
npm test

# Coverage report
npm run test -- --coverage --watchAll=false
```

## 📊 Database Management

### Make Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### Reset Database

```bash
# Be careful - this will delete all data!
python manage.py flush
python manage.py migrate
python manage.py createsuperuser
```

### Backup/Restore Database

```bash
# Backup
pg_dump learnarabic_db > backup.sql

# Restore
psql learnarabic_db < backup.sql
```

## 🔑 API Keys Required

To fully test the application, you'll need:

### Essential APIs:

- **OpenAI API Key** - For AI features (required)
- **Stripe API Keys** - For payments (test mode OK)
- **Database URL** - PostgreSQL connection

### Optional APIs:

- **PayPal API Keys** - Alternative payment method
- **Google OAuth** - Social authentication
- **Facebook OAuth** - Social authentication
- **AWS S3** - File storage (can use local for development)
- **Cloudinary** - Image processing alternative
- **Vimeo/YouTube** - Video hosting
- **Zoom API** - Video calling integration

### How to Get API Keys:

1. **OpenAI**: https://platform.openai.com/api-keys
2. **Stripe**: https://dashboard.stripe.com/apikeys
3. **Google OAuth**: https://console.developers.google.com/
4. **Facebook OAuth**: https://developers.facebook.com/
5. **PayPal**: https://developer.paypal.com/

## 🚨 Troubleshooting

### Common Issues:

#### Python Module Not Found

```bash
# Make sure virtual environment is activated
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
```

#### Database Connection Error

```bash
# Check PostgreSQL is running
sudo service postgresql status  # Linux
brew services list | grep postgresql  # macOS

# Check database exists
psql -l | grep learnarabic
```

#### Frontend Not Loading

```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### Redis Connection Error

```bash
# Check if Redis is running
redis-cli ping  # Should return PONG

# Start Redis
redis-server  # or use Docker
```

### Port Conflicts:

- Backend (8000): Change in `manage.py runserver`
- Frontend (3000): Set `PORT=3001 npm start`
- PostgreSQL (5432): Configure in database URL
- Redis (6379): Configure in Redis URL

## 📁 Project Structure

```
learnARABIC/
├── backend/                 # Django REST API
│   ├── apps/               # Django applications
│   │   ├── authentication/ # Auth & OAuth
│   │   ├── users/          # User management
│   │   ├── courses/        # Course content
│   │   ├── ai_features/    # AI integrations
│   │   ├── subscriptions/  # Billing & payments
│   │   ├── tutoring/       # Live sessions
│   │   └── progress/       # Learning analytics
│   ├── learnarabic/        # Main Django project
│   ├── utils/              # Shared utilities
│   ├── static/             # Static files
│   ├── media/              # User uploads
│   ├── templates/          # HTML templates
│   └── requirements.txt    # Python dependencies
├── frontend/               # React application
│   ├── public/             # Static assets
│   ├── src/                # Source code
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── store/          # Redux store
│   │   ├── hooks/          # Custom React hooks
│   │   ├── utils/          # Helper functions
│   │   └── types/          # TypeScript types
│   └── package.json        # Node dependencies
├── docs/                   # Documentation
├── .vscode/                # VS Code configuration
├── docker-compose.yml      # Docker setup
└── .env.example            # Environment template
```

## 🔄 Development Workflow

### Git Workflow:

```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git add .
git commit -m "feat: add your feature description"

# Push to remote
git push origin feature/your-feature-name

# Create pull request on GitHub
```

### Code Style:

- **Backend**: Black formatter, flake8 linting
- **Frontend**: Prettier formatter, ESLint
- **Commits**: Follow conventional commits format

### VS Code Extensions Installed:

- Python Extension Pack
- ES7+ React/Redux/React-Native snippets
- Tailwind CSS IntelliSense
- Thunder Client (API testing)
- GitLens
- Auto Rename Tag
- Prettier - Code formatter

## 🎯 Next Steps

1. **Complete the setup** following this guide
2. **Test the basic functionality** by running both servers
3. **Explore the API** at http://localhost:8000/api/docs/
4. **Check out the frontend** at http://localhost:3000
5. **Start developing** your features!

## 📞 Getting Help

If you encounter issues:

1. Check the troubleshooting section above
2. Look at the application logs in the terminal
3. Review the error messages carefully
4. Check if all required services are running
5. Verify your environment variables are correct

## 🎉 You're Ready!

Once everything is running, you should have:

- ✅ Django backend serving API at :8000
- ✅ React frontend at :3000
- ✅ PostgreSQL database connected
- ✅ Redis for caching/sessions
- ✅ All VS Code tools configured

Happy coding! 🚀
