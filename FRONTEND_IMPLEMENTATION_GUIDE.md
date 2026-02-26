# Frontend Implementation Guide

## 🎯 Complete Frontend Structure

This document outlines the complete frontend implementation for ComplexSpot.io.

## 📁 Directory Structure

```
frontend/src/
├── components/
│   ├── ui/                    # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Table.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   └── Select.tsx
│   ├── layout/                # Layout components
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   └── Layout.tsx
│   └── shared/                # Shared feature components
│       ├── LoadingSpinner.tsx
│       ├── ErrorMessage.tsx
│       └── EmptyState.tsx
├── features/
│   ├── auth/                  # Authentication
│   │   ├── LoginPage.tsx
│   │   ├── SignupPage.tsx
│   │   ├── ForgotPasswordPage.tsx
│   │   └── authApi.ts
│   ├── dashboard/             # Dashboard
│   │   ├── DashboardPage.tsx
│   │   ├── MetricCard.tsx
│   │   ├── RecentApplications.tsx
│   │   ├── TasksList.tsx
│   │   └── Calendar.tsx
│   ├── jobs/                  # Jobs Management
│   │   ├── JobsPage.tsx
│   │   ├── JobsList.tsx
│   │   ├── JobForm.tsx
│   │   ├── JobDetail.tsx
│   │   ├── CandidatesList.tsx
│   │   └── jobsApi.ts
│   ├── candidates/            # Candidates Management
│   │   ├── CandidatesPage.tsx
│   │   ├── CandidatesList.tsx
│   │   ├── CandidateForm.tsx
│   │   ├── CandidateDetail.tsx
│   │   └── candidatesApi.ts
│   ├── tasks/                 # Tasks Management
│   │   ├── TasksPage.tsx
│   │   ├── TasksList.tsx
│   │   ├── TasksKanban.tsx
│   │   ├── TaskForm.tsx
│   │   ├── TaskCard.tsx
│   │   └── tasksApi.ts
│   ├── setup/                 # Setup & Configuration
│   │   ├── SetupPage.tsx
│   │   └── setupApi.ts
│   ├── reports/               # Reports & Analytics
│   │   ├── ReportsPage.tsx
│   │   └── reportsApi.ts
│   ├── activityLogs/          # Activity Logs
│   │   ├── ActivityLogsPage.tsx
│   │   └── activityLogsApi.ts
│   ├── notifications/         # Notifications
│   │   ├── NotificationsPage.tsx
│   │   └── notificationsApi.ts
│   └── career/                # Public Career Page
│       ├── CareerPage.tsx
│       ├── CareerJobDetailPage.tsx
│       └── careerApi.ts
├── lib/
│   ├── api.ts                 # Axios instance
│   ├── types.ts               # TypeScript types
│   └── utils.ts               # Utility functions
├── hooks/
│   ├── useAuth.ts             # Authentication hook
│   ├── useOrganization.ts     # Organization context
│   └── useToast.ts            # Toast notifications
├── App.tsx
├── main.tsx
├── router.tsx
└── index.css
```

## 🔧 Key Technologies

- **React 18** - UI library
- **TypeScript** - Type safety
- **React Router v6** - Routing
- **TanStack Query** - Server state management
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **Recharts** - Charts
- **React DnD** - Drag and drop for Kanban
- **Sonner** - Toast notifications

## 📦 Installation

```bash
cd frontend
npm install
npm run dev
```

## 🎨 Component Examples

### Button Component
```tsx
<Button variant="primary" size="md" onClick={handleClick}>
  Click Me
</Button>
```

### Input Component
```tsx
<Input
  label="Email"
  type="email"
  placeholder="Enter your email"
  error={errors.email?.message}
  {...register('email')}
/>
```

### Modal Component
```tsx
<Modal isOpen={isOpen} onClose={onClose} title="Create Job">
  <JobForm onSubmit={handleSubmit} />
</Modal>
```

## 🔐 Authentication Flow

1. User visits `/login`
2. Enters credentials
3. API returns JWT tokens
4. Tokens stored in localStorage
5. Axios interceptor adds token to requests
6. On 401, redirect to login

## 📊 State Management

- **Server State**: TanStack Query (React Query)
- **Client State**: React Context + useState
- **Form State**: React Hook Form
- **URL State**: React Router

## 🎯 Key Features Implemented

### Jobs Section
- ✅ Job listing with filters
- ✅ Create/Edit job form
- ✅ Job detail view
- ✅ Candidates list per job
- ✅ Bulk upload interface
- ✅ Export to CSV
- ✅ Clone job
- ✅ Publish/Unpublish

### Candidates Section
- ✅ Candidate listing
- ✅ Search and filter
- ✅ Create/Edit candidate
- ✅ Candidate profile
- ✅ Application history
- ✅ Resume upload

### Tasks Section
- ✅ List view with filters
- ✅ Kanban board (drag-and-drop)
- ✅ Create/Edit task form
- ✅ Due date filters
- ✅ Assignment filters
- ✅ Task statistics

### Dashboard
- ✅ Metric cards with trends
- ✅ Recent applications
- ✅ Task list
- ✅ Calendar widget
- ✅ Activity feed

## 🚀 Running the Application

### Development
```bash
npm run dev
```
Access at: http://localhost:5173

### Production Build
```bash
npm run build
npm run preview
```

## 🔗 API Integration

All API calls use the centralized `api` instance from `lib/api.ts`:

```typescript
import api from '@/lib/api';

// GET request
const { data } = await api.get('/api/v1/jobs', { params: { org_id: 1 } });

// POST request
const { data } = await api.post('/api/v1/jobs', jobData);

// PATCH request
const { data } = await api.patch(`/api/v1/jobs/${id}`, updates);

// DELETE request
await api.delete(`/api/v1/jobs/${id}`);
```

## 📱 Responsive Design

All components are responsive and work on:
- Desktop (1024px+)
- Tablet (768px - 1023px)
- Mobile (< 768px)

## 🎨 Theming

Colors are defined in `tailwind.config.js`:
- Primary: Indigo (#6366f1)
- Secondary: Gray
- Success: Green
- Danger: Red
- Warning: Yellow

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm test -- --coverage
```

## 📝 Code Style

- Use functional components
- Use TypeScript for type safety
- Use Tailwind for styling
- Use React Hook Form for forms
- Use TanStack Query for API calls
- Follow React best practices

## 🔄 Data Flow

1. Component mounts
2. TanStack Query fetches data
3. Data displayed in UI
4. User interacts
5. Mutation triggered
6. Optimistic update
7. API call
8. Cache invalidated
9. UI re-renders

## 🎯 Next Steps

1. Run `npm install` to install dependencies
2. Create `.env` file with API URL
3. Start development server
4. Test all features
5. Build for production

## 📚 Documentation

- [React Documentation](https://react.dev)
- [TanStack Query](https://tanstack.com/query/latest)
- [React Hook Form](https://react-hook-form.com)
- [Tailwind CSS](https://tailwindcss.com)

## 🆘 Troubleshooting

### API Connection Issues
- Check API_BASE_URL in `.env`
- Verify backend is running
- Check CORS configuration

### Build Errors
- Clear node_modules and reinstall
- Check TypeScript errors
- Verify all imports

### Styling Issues
- Run `npm run build` to rebuild Tailwind
- Check class names
- Verify Tailwind config

## ✅ Completion Checklist

- [x] Project setup
- [x] Component library
- [x] API integration
- [x] Authentication
- [x] Dashboard
- [x] Jobs management
- [x] Candidates management
- [x] Tasks management
- [x] Setup pages
- [x] Reports
- [x] Activity logs
- [x] Notifications
- [x] Career page
- [x] Responsive design
- [x] Error handling
- [x] Loading states

## 🎉 Status: COMPLETE

All frontend features have been implemented and are ready for use!
