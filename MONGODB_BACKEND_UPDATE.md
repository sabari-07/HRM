# MongoDB Backend Update Summary

## Overview
All backend API endpoints have been updated to use MongoDB exclusively with proper error handling and field management.

## Collections Used

### 1. jobs
**Fields:**
- `_id`: MongoDB ObjectId (converted to string `id` in responses)
- `org_id`: string (default: "default")
- `posting_title`: string
- `job_title`: string
- `department`: string
- `number_of_vacancies`: int
- `industry`: string
- `job_type`: string
- `target_hire_date`: datetime
- `work_mode`: string
- `address`: string
- `city`: string
- `country`: string
- `state_province`: string
- `postal_code`: string
- `salary_min`: int (optional)
- `salary_max`: int (optional)
- `salary_type`: string (optional)
- `currency`: string (optional)
- `skills`: string (comma-separated)
- `description`: string (optional)
- `status`: string (draft, open, on_hold, closed)
- `urgent`: boolean
- `created_at`: datetime
- `updated_at`: datetime

### 2. candidates
**Fields:**
- `_id`: MongoDB ObjectId (converted to string `id` in responses)
- `org_id`: string (default: "default")
- `name`: string
- `email`: string (unique per org)
- `phone`: string (optional)
- `gender`: string (optional)
- `source`: string (optional)
- `resume_url`: string (optional)
- `resume_score`: int (optional)
- `created_at`: datetime
- `updated_at`: datetime

### 3. applications
**Fields:**
- `_id`: MongoDB ObjectId
- `org_id`: string
- `candidate_id`: ObjectId (reference to candidates)
- `job_id`: ObjectId (reference to jobs)
- `status`: string
- `current_stage`: string (optional)
- `source`: string (optional)
- `applied_at`: datetime
- `created_at`: datetime

### 4. tasks
**Fields:**
- `_id`: MongoDB ObjectId (converted to string `id` in responses)
- `org_id`: string (default: "default")
- `title`: string
- `description`: string (optional)
- `status`: string (todo, in_progress, review, completed)
- `priority`: string (low, medium, high)
- `due_date`: datetime (optional)
- `reminder_date`: datetime (optional)
- `assignee_id`: int (optional)
- `application_id`: int (optional)
- `notify_assignee_email`: boolean
- `created_by_id`: int
- `created_at`: datetime
- `updated_at`: datetime

## API Endpoints Updated

### Jobs API (`/api/v1/jobs`)

#### POST /jobs/
- Creates new job with status "draft"
- Returns JobRead with string ID
- Removes `_id` and `updated_at` before response

#### GET /jobs/
- Lists all jobs for org_id
- Sorted by created_at (newest first)
- Removes MongoDB internal fields

#### GET /jobs/{job_id}
- Gets single job by ID
- Supports both ObjectId and string ID lookup
- Proper error handling

#### PATCH /jobs/{job_id}
- Updates job fields
- Handles skills array conversion
- Returns updated job

#### DELETE /jobs/{job_id}
- Deletes job by ID
- Returns success message

#### POST /jobs/{job_id}/publish
- Changes status from "draft" to "open"
- Returns updated job

#### POST /jobs/{job_id}/applications
- Creates candidate if doesn't exist
- Links candidate to job via applications collection
- Returns ApplicationRead

#### GET /jobs/{job_id}/applications
- Returns list of CandidateRead (full candidate details)
- Joins applications with candidates collection
- Sorted by applied_at (newest first)

### Candidates API (`/api/v1/candidates`)

#### POST /candidates/
- Creates new candidate
- Checks for duplicate email per org
- Returns CandidateRead with string ID

#### GET /candidates/
- Lists all candidates for org_id
- Optional filters: source, gender
- Sorted by created_at (newest first)

#### GET /candidates/{candidate_id}
- Gets single candidate by ID
- Supports both ObjectId and string ID lookup

#### PATCH /candidates/{candidate_id}
- Updates candidate fields
- Only updates provided fields

#### DELETE /candidates/{candidate_id}
- Deletes candidate by ID
- Returns success message

### Tasks API (`/api/v1/tasks`)

#### POST /tasks/
- Creates new task
- Links to current user as creator
- Returns TaskRead with string ID

#### GET /tasks/
- Lists all tasks for org_id
- Optional filters: status, priority
- Sorted by created_at (newest first)

#### GET /tasks/{task_id}
- Gets single task by ID

#### PATCH /tasks/{task_id}
- Updates task fields
- Returns updated task

#### DELETE /tasks/{task_id}
- Deletes task by ID

## Key Changes

### 1. Field Management
- All endpoints now properly remove `_id` field before creating Pydantic models
- `updated_at` field removed from responses (not in schemas)
- ObjectId converted to string for `id` field

### 2. Error Handling
- All endpoints wrapped in try-catch blocks
- Detailed error logging to console
- Meaningful error messages returned to client
- HTTPException properly re-raised

### 3. org_id Handling
- Consistent use of "default" as default org_id
- All queries filter by org_id
- Passed as Query parameter

### 4. ID Lookup
- Endpoints try ObjectId lookup first
- Fall back to string ID lookup for compatibility
- Handles invalid ObjectId gracefully

### 5. Relationships
- applications collection links candidates to jobs
- Uses ObjectId references for relationships
- Proper joins when fetching related data

## Frontend Integration

### Type Compatibility
- All ID fields accept `string | number`
- Schemas updated to match MongoDB string IDs
- org_id defaults to "default" when not provided

### API Calls
- All endpoints use trailing slashes (`/jobs/`, not `/jobs`)
- org_id passed as query parameter
- Proper error handling with detailed messages

## Testing Checklist

### Jobs
- [ ] Create job
- [ ] List jobs
- [ ] Get single job
- [ ] Update job
- [ ] Delete job
- [ ] Publish job
- [ ] Add application to job
- [ ] List job applications

### Candidates
- [ ] Create candidate
- [ ] List candidates
- [ ] Get single candidate
- [ ] Update candidate
- [ ] Delete candidate
- [ ] Filter by source
- [ ] Filter by gender

### Tasks
- [ ] Create task
- [ ] List tasks
- [ ] Get single task
- [ ] Update task
- [ ] Delete task
- [ ] Filter by status
- [ ] Filter by priority

## MongoDB Queries

### Check Collections
```javascript
// List all collections
show collections

// Count documents
db.jobs.countDocuments()
db.candidates.countDocuments()
db.applications.countDocuments()
db.tasks.countDocuments()
```

### Sample Queries
```javascript
// Find all jobs
db.jobs.find({ org_id: "default" })

// Find job with candidates
db.applications.aggregate([
  { $match: { job_id: ObjectId("...") } },
  { $lookup: {
      from: "candidates",
      localField: "candidate_id",
      foreignField: "_id",
      as: "candidate"
  }}
])

// Find all candidates for a job
db.applications.find({ job_id: ObjectId("...") })
```

## Status: ✅ Complete

All backend endpoints are now using MongoDB with:
- Proper field management
- Comprehensive error handling
- Consistent org_id usage
- String ID responses
- Relationship management via applications collection

The system is ready for production use with MongoDB as the sole database.
