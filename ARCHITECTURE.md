# EasyHire ATS - System Architecture

## 📋 Table of Contents
1. [Overview](#overview)
2. [High-Level Architecture](#high-level-architecture)
3. [Technology Stack](#technology-stack)
4. [System Components](#system-components)
5. [Data Architecture](#data-architecture)
6. [API Architecture](#api-architecture)
7. [Frontend Architecture](#frontend-architecture)
8. [Security Architecture](#security-architecture)
9. [Deployment Architecture](#deployment-architecture)
10. [Scalability Considerations](#scalability-considerations)

---

## Overview

**EasyHire** is a modern Applicant Tracking System (ATS) built with a microservices-inspired architecture using FastAPI (Python) for the backend and React (TypeScript) for the frontend. The system uses MongoDB as its primary database for flexible document storage.

### Key Characteristics
- **Architecture Pattern**: Three-tier architecture (Presentation, Business Logic, Data)
- **API Style**: RESTful API
- **Database**: Document-oriented (MongoDB)
- **Authentication**: JWT-based with refresh tokens
- **File Storage**: Local filesystem (development) / AWS S3 (production)

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  React SPA (TypeScript + Vite)                           │   │
│  │  - React Router (Navigation)                             │   │
│  │  - TanStack Query (State Management)                     │   │
│  │  - Axios (HTTP Client)                                   │   │
│  │  - Tailwind CSS (Styling)                                │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↕ HTTP/HTTPS
┌─────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                           │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  FastAPI Backend (Python 3.11+)                          │   │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐         │   │
│  │  │ API Routes │  │ Auth Layer │  │ Middleware │         │   │
│  │  └────────────┘  └────────────┘  └────────────┘         │   │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐         │   │
│  │  │  Business  │  │ Validation │  │   Email    │         │   │
│  │  │   Logic    │  │  (Pydantic)│  │  Service   │         │   │
│  │  └────────────┘  └────────────┘  └────────────┘         │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↕ PyMongo/Motor
┌─────────────────────────────────────────────────────────────────┐
│                         DATA LAYER                               │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  MongoDB (NoSQL Document Database)                       │   │
│  │  - Collections: users, jobs, candidates, applications    │   │
│  │  - Indexes for performance optimization                  │   │
│  │  - BSON document storage                                 │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  File Storage                                            │   │
│  │  - Local: ./uploads (development)                        │   │
│  │  - Cloud: AWS S3 (production)                            │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Technology Stack

### Frontend Stack
```
┌─────────────────────────────────────────┐
│ React 18.3.1                            │
│ ├── TypeScript 5.6.3                    │
│ ├── Vite 6.0.1 (Build Tool)             │
│ ├── React Router 6.28.0 (Routing)       │
│ ├── TanStack Query 5.56.0 (State)       │
│ ├── Axios 1.7.7 (HTTP Client)           │
│ ├── React Hook Form 7.51.0 (Forms)      │
│ ├── Zod 3.22.4 (Validation)             │
│ ├── Tailwind CSS 3.4.1 (Styling)        │
│ ├── Lucide React (Icons)                │
│ ├── Recharts 2.12.0 (Charts)            │
│ ├── React DnD 16.0.1 (Drag & Drop)      │
│ └── Date-fns 3.3.1 (Date Utils)         │
└─────────────────────────────────────────┘
```

### Backend Stack
```
┌─────────────────────────────────────────┐
│ FastAPI (Web Framework)                 │
│ ├── Uvicorn (ASGI Server)               │
│ ├── Pydantic (Data Validation)          │
│ ├── PyMongo (MongoDB Driver)            │
│ ├── Motor (Async MongoDB)               │
│ ├── Python-JOSE (JWT)                   │
│ ├── Passlib + Bcrypt (Password Hash)    │
│ ├── Python-Multipart (File Upload)      │
│ ├── Jinja2 (Email Templates)            │
│ ├── Boto3 (AWS S3)                      │
│ └── HTTPX (HTTP Client)                 │
└─────────────────────────────────────────┘
```

### Database & Storage
```
┌─────────────────────────────────────────┐
│ MongoDB 5.0+ (Primary Database)         │
│ ├── PyMongo (Sync Driver)               │
│ └── Motor (Async Driver)                │
│                                         │
│ File Storage                            │
│ ├── Local Filesystem (Dev)              │
│ └── AWS S3 (Production)                 │
└─────────────────────────────────────────┘
```

---

## System Components

### 1. Frontend Components

```
frontend/
├── src/
│   ├── api/                    # API client configuration
│   │   └── client.ts           # Axios instance with interceptors
│   │
│   ├── components/             # Reusable UI components
│   │   └── ui/                 # Base UI components
│   │       ├── Button.tsx
│   │       ├── Input.tsx
│   │       └── Modal.tsx
│   │
│   ├── features/               # Feature-based modules
│   │   ├── auth/               # Authentication
│   │   │   ├── LoginPage.tsx
│   │   │   └── RegisterPage.tsx
│   │   │
│   │   ├── jobs/               # Job management
│   │   │   ├── CreateJobPage.tsx
│   │   │   ├── JobsListPage.tsx
│   │   │   ├── JobPreviewPage.tsx
│   │   │   ├── AddCandidatePage.tsx
│   │   │   ├── BulkImportPage.tsx
│   │   │   └── stages/         # Multi-step job creation
│   │   │       ├── JobInformationStage.tsx
│   │   │       ├── ApplicationDetailsStage.tsx
│   │   │       ├── HiringPipelineStage.tsx
│   │   │       └── PublishJobStage.tsx
│   │   │
│   │   ├── candidates/         # Candidate management
│   │   │   ├── CandidatesListPage.tsx
│   │   │   ├── CandidatePreviewPage.tsx
│   │   │   └── sections/       # Candidate detail sections
│   │   │       ├── ResumeSection.tsx
│   │   │       ├── InterviewsSection.tsx
│   │   │       ├── NotesSection.tsx
│   │   │       ├── FeedbackSection.tsx
│   │   │       ├── TasksSection.tsx
│   │   │       └── EmailsSection.tsx
│   │   │
│   │   ├── career/             # Public career page
│   │   │   └── CareerPage.tsx
│   │   │
│   │   └── dashboard/          # Analytics dashboard
│   │       └── DashboardPage.tsx
│   │
│   ├── shared/                 # Shared components
│   │   └── Layout.tsx          # Main app layout
│   │
│   ├── lib/                    # Utilities and types
│   │   ├── api.ts              # API functions
│   │   └── types.ts            # TypeScript types
│   │
│   ├── App.tsx                 # Root component
│   └── main.tsx                # Entry point
```

### 2. Backend Components

```
backend/
├── app/
│   ├── api/                    # API layer
│   │   └── v1/                 # API version 1
│   │       ├── __init__.py     # API router aggregation
│   │       ├── auth.py         # Authentication endpoints
│   │       ├── jobs.py         # Job CRUD operations
│   │       ├── jobs_extended.py # Advanced job features
│   │       ├── candidates.py   # Candidate management
│   │       ├── candidates_mongodb.py
│   │       ├── tasks.py        # Task management
│   │       ├── tasks_mongodb.py
│   │       ├── dashboard_mongodb.py # Analytics
│   │       ├── career.py       # Public career page API
│   │       ├── uploads.py      # File upload handling
│   │       ├── orgs.py         # Organization management
│   │       ├── reports.py      # Reporting endpoints
│   │       └── activity_logs.py # Activity tracking
│   │
│   ├── core/                   # Core functionality
│   │   ├── config.py           # Configuration management
│   │   ├── auth.py             # JWT authentication
│   │   ├── mongodb.py          # MongoDB connection
│   │   ├── storage.py          # File storage abstraction
│   │   └── email.py            # Email service
│   │
│   ├── schemas/                # Pydantic models
│   │   ├── auth.py             # Auth schemas
│   │   ├── jobs.py             # Job schemas
│   │   ├── candidates.py       # Candidate schemas
│   │   └── tasks.py            # Task schemas
│   │
│   └── main.py                 # FastAPI application
│
├── alembic/                    # Database migrations (legacy)
├── uploads/                    # Local file storage
└── requirements.txt            # Python dependencies
```

---

## Data Architecture

### MongoDB Collections Schema

#### 1. Users Collection
```javascript
{
  _id: ObjectId,
  email: String (unique, indexed),
  hashed_password: String,
  full_name: String,
  google_id: String (optional, indexed),
  is_active: Boolean,
  is_verified: Boolean,
  verification_code: String,
  created_at: DateTime,
  updated_at: DateTime
}
```

#### 2. Organizations Collection
```javascript
{
  _id: ObjectId,
  name: String,
  slug: String (unique, indexed),
  owner_user_id: ObjectId (indexed),
  settings: Object,
  created_at: DateTime,
  updated_at: DateTime
}
```

#### 3. Jobs Collection
```javascript
{
  _id: ObjectId,
  org_id: String (indexed),
  posting_title: String,
  job_title: String,
  department: String,
  number_of_vacancies: Number,
  industry: String,
  job_type: String,
  work_mode: String,
  address: String,
  city: String,
  country: String,
  state_province: String,
  postal_code: String,
  salary_min: Number,
  salary_max: Number,
  salary_type: String,
  currency: String,
  skills: String (comma-separated),
  description: String,
  status: String (indexed), // draft, open, on_hold, closed
  urgent: Boolean,
  created_at: DateTime (indexed),
  updated_at: DateTime
}
```

#### 4. Candidates Collection
```javascript
{
  _id: ObjectId,
  org_id: String (indexed),
  name: String,
  email: String (indexed),
  phone: String,
  gender: String,
  source: String,
  resume_url: String,
  resume_score: Number,
  created_at: DateTime,
  updated_at: DateTime
}
```

#### 5. Applications Collection (Junction)
```javascript
{
  _id: ObjectId,
  org_id: String (indexed),
  candidate_id: ObjectId (indexed),
  job_id: ObjectId (indexed),
  status: String,
  current_stage: String, // Sourced, Screening, Interview, Offered, Hired, Disqualified
  source: String,
  applied_at: DateTime,
  created_at: DateTime,
  updated_at: DateTime
}
```

#### 6. Tasks Collection
```javascript
{
  _id: ObjectId,
  org_id: String (indexed),
  title: String,
  description: String,
  assignee_id: ObjectId (indexed),
  created_by_id: ObjectId (indexed),
  status: String,
  priority: String,
  due_date: DateTime,
  created_at: DateTime,
  updated_at: DateTime
}
```

#### 7. Calendar Events Collection
```javascript
{
  _id: ObjectId,
  org_id: String (indexed),
  title: String,
  description: String,
  start_datetime: DateTime (indexed),
  end_datetime: DateTime,
  attendees: Array<String>,
  location: String,
  created_at: DateTime
}
```

### Data Relationships

```
┌──────────────┐
│     User     │
└──────┬───────┘
       │ owns
       ↓
┌──────────────┐
│Organization  │
└──────┬───────┘
       │ has many
       ↓
┌──────────────┐         ┌──────────────┐
│     Jobs     │←────────│  Candidates  │
└──────┬───────┘  many   └──────────────┘
       │          to
       │          many
       ↓
┌──────────────┐
│ Applications │ (Junction Table)
│ - job_id     │
│ - candidate_id│
│ - stage      │
└──────────────┘
```

---

## API Architecture

### RESTful API Design

**Base URL**: `http://localhost:8000/api/v1`

### Authentication Endpoints
```
POST   /auth/register          # User registration
POST   /auth/login             # User login
POST   /auth/refresh           # Refresh access token
GET    /auth/me                # Get current user
POST   /auth/verify-email      # Verify email
```

### Job Management Endpoints
```
POST   /jobs                   # Create job
GET    /jobs                   # List all jobs
GET    /jobs/{id}              # Get job details
PATCH  /jobs/{id}              # Update job
DELETE /jobs/{id}              # Delete job
POST   /jobs/{id}/publish      # Publish job
GET    /jobs/{id}/applications # List job applications
POST   /jobs/{id}/applications # Add candidate to job
PATCH  /jobs/{id}/applications/{candidate_id}/stage # Update stage
```

### Candidate Management Endpoints
```
POST   /candidates             # Create candidate
GET    /candidates             # List all candidates
GET    /candidates/{id}        # Get candidate details
PATCH  /candidates/{id}        # Update candidate
DELETE /candidates/{id}        # Delete candidate
```

### Task Management Endpoints
```
POST   /tasks                  # Create task
GET    /tasks                  # List tasks
GET    /tasks/{id}             # Get task details
PATCH  /tasks/{id}             # Update task
DELETE /tasks/{id}             # Delete task
```

### Dashboard & Analytics
```
GET    /dashboard              # Get dashboard metrics
GET    /reports/candidates     # Candidate reports
GET    /reports/jobs           # Job reports
```

### File Upload
```
POST   /uploads/resume         # Upload resume
POST   /uploads/document       # Upload document
GET    /uploads/{filename}     # Serve uploaded file
```

### Public Career Page
```
GET    /career/jobs            # List public jobs
GET    /career/jobs/{id}       # Get public job details
POST   /career/apply           # Submit application
```

### API Response Format

**Success Response**:
```json
{
  "id": "699e1b85c98c85d984122754",
  "posting_title": "Senior Developer",
  "status": "open",
  "created_at": "2024-02-26T10:00:00Z"
}
```

**Error Response**:
```json
{
  "detail": "Job not found"
}
```

---

## Frontend Architecture

### Component Architecture Pattern

**Feature-Based Structure**: Components organized by business domain

```
┌─────────────────────────────────────────┐
│           App Component                  │
│  ┌───────────────────────────────────┐  │
│  │      React Router                 │  │
│  │  ┌─────────────────────────────┐  │  │
│  │  │   Protected Routes          │  │  │
│  │  │  ┌───────────────────────┐  │  │  │
│  │  │  │  Feature Modules      │  │  │  │
│  │  │  │  - Jobs               │  │  │  │
│  │  │  │  - Candidates         │  │  │  │
│  │  │  │  - Dashboard          │  │  │  │
│  │  │  └───────────────────────┘  │  │  │
│  │  └─────────────────────────────┘  │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### State Management Strategy

1. **Server State**: TanStack Query (React Query)
   - API data caching
   - Automatic refetching
   - Optimistic updates

2. **Local State**: React useState/useReducer
   - Form state
   - UI state (modals, dropdowns)

3. **URL State**: React Router
   - Navigation state
   - Query parameters

### Routing Structure

```
/                           → Landing/Login
/register                   → Registration
/app/:orgSlug/              → Main app layout
  ├── dashboard             → Dashboard
  ├── jobs                  → Jobs list
  │   ├── create            → Create job
  │   ├── :jobId/preview    → Job details
  │   ├── :jobId/add-candidate → Add candidate
  │   └── :jobId/bulk-import → Bulk import
  ├── candidates            → Candidates list
  │   └── :candidateId      → Candidate details
  ├── tasks                 → Tasks list
  └── settings              → Settings
/career/:orgSlug            → Public career page
  └── jobs/:jobId           → Public job details
```

---

## Security Architecture

### Authentication Flow

```
┌──────────┐                ┌──────────┐                ┌──────────┐
│  Client  │                │  Backend │                │ MongoDB  │
└────┬─────┘                └────┬─────┘                └────┬─────┘
     │                           │                           │
     │ 1. POST /auth/login       │                           │
     │ (email, password)         │                           │
     ├──────────────────────────>│                           │
     │                           │ 2. Verify credentials     │
     │                           ├──────────────────────────>│
     │                           │<──────────────────────────┤
     │                           │ 3. Generate JWT tokens    │
     │                           │                           │
     │ 4. Return tokens          │                           │
     │<──────────────────────────┤                           │
     │ (access_token,            │                           │
     │  refresh_token)           │                           │
     │                           │                           │
     │ 5. API Request            │                           │
     │ (Authorization: Bearer)   │                           │
     ├──────────────────────────>│                           │
     │                           │ 6. Validate JWT           │
     │                           │                           │
     │ 7. Response               │                           │
     │<──────────────────────────┤                           │
```

### Security Features

1. **Password Security**
   - Bcrypt hashing (12 rounds)
   - No plain text storage

2. **JWT Tokens**
   - Access token: 24 hours
   - Refresh token: 7 days
   - HS256 algorithm

3. **CORS Protection**
   - Whitelist allowed origins
   - Credentials support

4. **Input Validation**
   - Pydantic schemas
   - Type checking
   - SQL injection prevention (NoSQL)

5. **File Upload Security**
   - File type validation
   - Size limits (5MB)
   - Sanitized filenames

---

## Deployment Architecture

### Development Environment

```
┌─────────────────────────────────────────┐
│  Developer Machine                      │
│  ┌───────────────────────────────────┐  │
│  │  Frontend (Vite Dev Server)       │  │
│  │  http://localhost:5173            │  │
│  └───────────────────────────────────┘  │
│  ┌───────────────────────────────────┐  │
│  │  Backend (Uvicorn)                │  │
│  │  http://localhost:8000            │  │
│  └───────────────────────────────────┘  │
│  ┌───────────────────────────────────┐  │
│  │  MongoDB (Local)                  │  │
│  │  mongodb://localhost:27017        │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### Production Environment (Recommended)

```
┌─────────────────────────────────────────────────────────┐
│                    Cloud Provider (AWS/GCP/Azure)        │
│                                                          │
│  ┌────────────────────────────────────────────────┐     │
│  │  CDN (CloudFront/CloudFlare)                   │     │
│  │  - Static assets                               │     │
│  │  - Frontend build                              │     │
│  └────────────────────────────────────────────────┘     │
│                         ↓                                │
│  ┌────────────────────────────────────────────────┐     │
│  │  Load Balancer                                 │     │
│  └────────────────────────────────────────────────┘     │
│                         ↓                                │
│  ┌────────────────────────────────────────────────┐     │
│  │  Application Servers (Docker/K8s)              │     │
│  │  ┌──────────────┐  ┌──────────────┐            │     │
│  │  │  FastAPI     │  │  FastAPI     │            │     │
│  │  │  Instance 1  │  │  Instance 2  │            │     │
│  │  └──────────────┘  └──────────────┘            │     │
│  └────────────────────────────────────────────────┘     │
│                         ↓                                │
│  ┌────────────────────────────────────────────────┐     │
│  │  MongoDB Atlas (Managed)                       │     │
│  │  - Replica Set                                 │     │
│  │  - Automatic backups                           │     │
│  └────────────────────────────────────────────────┘     │
│                                                          │
│  ┌────────────────────────────────────────────────┐     │
│  │  AWS S3 (File Storage)                         │     │
│  │  - Resume uploads                              │     │
│  │  - Document storage                            │     │
│  └────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────┘
```

### Containerization (Docker)

**Backend Dockerfile**:
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Frontend Dockerfile**:
```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**Docker Compose**:
```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - MONGODB_URL=mongodb://mongo:27017
    depends_on:
      - mongo
  
  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
  
  mongo:
    image: mongo:5.0
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

---

## Scalability Considerations

### Horizontal Scaling

1. **Application Layer**
   - Stateless FastAPI instances
   - Load balancer distribution
   - Session storage in MongoDB

2. **Database Layer**
   - MongoDB replica sets
   - Read replicas for queries
   - Sharding for large datasets

3. **File Storage**
   - AWS S3 for unlimited storage
   - CDN for fast delivery
   - Presigned URLs for security

### Performance Optimization

1. **Database Indexes**
   ```python
   # Critical indexes
   jobs.create_index("org_id")
   jobs.create_index("status")
   candidates.create_index("email")
   applications.create_index([("job_id", 1), ("candidate_id", 1)])
   ```

2. **API Caching**
   - Redis for session storage
   - Query result caching
   - CDN for static assets

3. **Frontend Optimization**
   - Code splitting
   - Lazy loading
   - Image optimization
   - Bundle size reduction

### Monitoring & Observability

```
┌─────────────────────────────────────────┐
│  Application Monitoring                 │
│  ┌───────────────────────────────────┐  │
│  │  Logs (CloudWatch/ELK)            │  │
│  │  - Application logs               │  │
│  │  - Error tracking                 │  │
│  └───────────────────────────────────┘  │
│  ┌───────────────────────────────────┐  │
│  │  Metrics (Prometheus/Grafana)     │  │
│  │  - Request rate                   │  │
│  │  - Response time                  │  │
│  │  - Error rate                     │  │
│  └───────────────────────────────────┘  │
│  ┌───────────────────────────────────┐  │
│  │  Tracing (Jaeger/DataDog)         │  │
│  │  - Request flow                   │  │
│  │  - Performance bottlenecks        │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

---

## Future Architecture Enhancements

### Microservices Migration Path

```
Current Monolith → Modular Monolith → Microservices

┌─────────────────────────────────────────┐
│  Future Microservices Architecture      │
│  ┌───────────────────────────────────┐  │
│  │  API Gateway (Kong/AWS API GW)    │  │
│  └───────────────────────────────────┘  │
│           ↓         ↓         ↓          │
│  ┌────────┐  ┌────────┐  ┌────────┐    │
│  │  Auth  │  │  Jobs  │  │Candidate│    │
│  │Service │  │Service │  │ Service │    │
│  └────────┘  └────────┘  └────────┘    │
│       ↓           ↓           ↓          │
│  ┌────────────────────────────────┐     │
│  │  Event Bus (RabbitMQ/Kafka)    │     │
│  └────────────────────────────────┘     │
└─────────────────────────────────────────┘
```

### AI/ML Integration

- Resume parsing service
- Candidate matching algorithm
- Interview scheduling optimization
- Predictive analytics

---

## Conclusion

EasyHire follows a modern, scalable architecture that balances simplicity with extensibility. The three-tier design with MongoDB provides flexibility for rapid development while maintaining clear separation of concerns. The system is designed to scale horizontally and can evolve from a monolith to microservices as needed.

**Key Strengths**:
- ✅ Clean separation of concerns
- ✅ RESTful API design
- ✅ Flexible document storage
- ✅ Modern frontend stack
- ✅ JWT-based security
- ✅ Scalable architecture

**Next Steps**:
- Implement caching layer (Redis)
- Add comprehensive monitoring
- Set up CI/CD pipeline
- Implement automated testing
- Deploy to production environment
