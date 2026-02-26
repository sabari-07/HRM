# ComplexSpot.io - Recruitment Platform

A comprehensive recruitment management platform built with FastAPI (Python) backend and React (TypeScript) frontend.

## Features

- ✅ User Authentication (Email/Password & Google OAuth)
- ✅ Multi-organization Support
- ✅ Job Management
- ✅ Candidate Applications
- ✅ Task Management with Kanban View
- ✅ Dashboard with Analytics
- ✅ Setup & Configuration
- ✅ Reports & Analytics
- ✅ Activity Logs
- ✅ Notifications
- ✅ Public Career Page
- ✅ File Upload (Resumes, Banners)
- ✅ Email Notifications

## Tech Stack

### Backend
- FastAPI (Python 3.10+)
- SQLAlchemy ORM
- Alembic (Database Migrations)
- PostgreSQL / SQLite
- JWT Authentication
- SMTP Email Service
- File Storage (Local/S3)

### Frontend
- React 18
- TypeScript
- React Router
- TanStack Query
- Axios
- Vite

## Project Structure

```
.
├── backend/
│   ├── alembic/              # Database migrations
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/          # API endpoints
│   │   ├── core/            # Core functionality (auth, config, db)
│   │   ├── models/          # Database models
│   │   └── schemas/         # Pydantic schemas
│   ├── requirements.txt
│   └── alembic.ini
├── frontend/
│   ├── src/
│   │   ├── api/            # API client
│   │   ├── features/       # Feature modules
│   │   ├── shared/         # Shared components
│   │   └── router.tsx      # Route configuration
│   ├── package.json
│   └── vite.config.ts
└── IMPLEMENTATION_STATUS.md
```

## Setup Instructions

### Prerequisites
- Python 3.10 or higher
- Node.js 18 or higher
- PostgreSQL (for production) or SQLite (for development)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
```

3. Activate virtual environment:
```bash
# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Create `.env` file from example:
```bash
copy .env.example .env  # Windows
cp .env.example .env    # Linux/Mac
```

6. Update `.env` with your configuration (database, email, etc.)

7. Run database migrations:
```bash
alembic upgrade head
```

8. Start the development server:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at: http://localhost:8000
API Documentation: http://localhost:8000/docs

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

Frontend will be available at: http://localhost:5173

## Configuration

### Email Setup (Gmail Example)

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Update `.env`:
```
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-16-character-app-password
```

### File Upload

By default, files are stored locally in `./uploads` directory. For production, configure AWS S3:

```
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET=your-bucket-name
AWS_REGION=us-east-1
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/signup` - Create new account
- `POST /api/v1/auth/verify-email` - Verify email with code
- `POST /api/v1/auth/resend-verification-code` - Resend verification code
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/forgot-password` - Request password reset
- `POST /api/v1/auth/reset-password` - Reset password
- `POST /api/v1/auth/google/login` - Google OAuth login

### Organizations
- `POST /api/v1/orgs` - Create organization
- `GET /api/v1/orgs/my` - List user's organizations

### Jobs
- `POST /api/v1/jobs` - Create job
- `GET /api/v1/jobs` - List jobs
- `GET /api/v1/jobs/{id}` - Get job details
- `POST /api/v1/jobs/{id}/publish` - Publish job
- `POST /api/v1/jobs/{id}/applications` - Add application
- `GET /api/v1/jobs/{id}/applications` - List applications

### Tasks
- `POST /api/v1/tasks` - Create task
- `GET /api/v1/tasks` - List tasks
- `GET /api/v1/tasks/{id}` - Get task
- `PATCH /api/v1/tasks/{id}` - Update task
- `DELETE /api/v1/tasks/{id}` - Delete task

### Dashboard
- `GET /api/v1/dashboard/summary` - Get dashboard metrics
- `GET /api/v1/dashboard/tasks` - Get recent tasks
- `GET /api/v1/dashboard/calendar` - Get calendar events

### Setup
- Job Titles, Departments, Education, Industries CRUD
- Application Form Questions
- Hiring Pipelines
- Email Templates
- Career Page Settings

### Reports
- `GET /api/v1/reports/jobs` - Job reports
- `GET /api/v1/reports/recruiters` - Recruiter analytics

### Activity Logs
- `GET /api/v1/activity-logs` - List activity logs

### Notifications
- `GET /api/v1/notifications` - List notifications
- `POST /api/v1/notifications/{id}/read` - Mark as read

### Uploads
- `POST /api/v1/uploads/resume` - Upload resume
- `POST /api/v1/uploads/banner` - Upload banner
- `POST /api/v1/uploads/document` - Upload document

### Career Page (Public)
- `GET /api/v1/career/jobs` - List public jobs
- `GET /api/v1/career/jobs/{id}` - Get public job
- `POST /api/v1/career/jobs/{id}/apply` - Apply to job

## Development

### Running Tests
```bash
# Backend
cd backend
pytest

# Frontend
cd frontend
npm test
```

### Code Formatting
```bash
# Backend
black app/
isort app/

# Frontend
npm run lint
```

## Deployment

### Backend Deployment

1. Set environment to production in `.env`:
```
ENVIRONMENT=production
DEBUG=false
```

2. Use PostgreSQL database:
```
DATABASE_URL=postgresql+psycopg2://user:pass@host:5432/db
```

3. Set strong SECRET_KEY

4. Configure production CORS origins

5. Use a production WSGI server:
```bash
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker
```

### Frontend Deployment

1. Build for production:
```bash
npm run build
```

2. Deploy `dist/` folder to your hosting service (Vercel, Netlify, etc.)

## Environment Variables

See `.env.example` for all available configuration options.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

Proprietary - All rights reserved

## Support

For support, email support@complexspot.io

## Implementation Status

See [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md) for detailed feature implementation status.
