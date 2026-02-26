# Dashboard and Candidates Display Fix

## Issues Fixed

### 1. Job Opening Candidate Count Not Showing ✅
**Problem**: The jobs list table was showing hardcoded "0" for applications count.

**Solution**: 
- Updated `backend/app/api/v1/jobs.py` to count applications for each job in real-time
- Modified the `list_jobs` endpoint to query the applications collection and include `applications_count` field
- The endpoint now returns a dynamic response with the actual count instead of using the strict JobRead model
- Updated `frontend/src/features/jobs/JobsListPage.tsx` to display the actual count from the API

### 2. Candidates Not Showing in Candidates Section ✅
**Problem**: Candidates added to jobs were not appearing in the candidates list page.

**Solution**:
- Fixed `frontend/src/features/candidates/CandidatesListPage.tsx` to use `org_id: "default"` consistently with MongoDB
- Ensured candidates are properly fetched from the MongoDB candidates collection

### 3. Active Job Count Not Showing in Dashboard ✅
**Problem**: Dashboard was showing zeros for all metrics.

**Solution**:
- Created new `backend/app/api/v1/dashboard_mongodb.py` with MongoDB-based metrics calculation
- Updated `backend/app/api/v1/__init__.py` to use the new MongoDB dashboard API
- Dashboard now calculates:
  - Active Jobs (status = "open")
  - New Applications (current month vs previous month)
  - Interviews Held
  - Offers Provided
  - Candidates Hired
  - Percentage changes month-over-month

### 4. Dashboard Layout Improvements ✅
**Problem**: Dashboard had TODO section and charts didn't cover full page.

**Solution**:
- Removed TODO tasks section from dashboard
- Updated layout to use responsive grid (5 columns on large screens)
- Improved metric cards with better styling:
  - Larger, more prominent numbers
  - Color-coded percentage changes (green for positive, red for negative)
  - Up/down arrows for visual indicators
  - Better spacing and shadows

### 5. Job Preview Candidates Display ✅
**Problem**: Candidates were showing in job preview but with limited information.

**Solution**:
- Updated `ApplicationRead` schema to include all candidate fields
- Modified `list_applications` endpoint to return complete candidate data
- Now shows: name, email, phone, source, resume_url, resume_score, gender, status

### 6. Back Navigation from Candidate Preview ✅
**Problem**: When viewing a candidate from a job's candidate list and clicking back, it would navigate to the general candidates page instead of back to the job.

**Solution**:
- Updated `frontend/src/features/candidates/CandidatePreviewPage.tsx` to use React Router's location state
- Modified `frontend/src/features/jobs/JobPreviewPage.tsx` to pass referrer information when navigating to candidate preview
- Updated `frontend/src/features/candidates/CandidatesListPage.tsx` to also pass referrer info
- Back button now correctly returns to the page where the user came from (job preview or candidates list)

## Files Modified

### Backend
1. `backend/app/api/v1/dashboard_mongodb.py` - NEW: MongoDB-based dashboard API
2. `backend/app/api/v1/jobs.py` - Added real-time applications count to list_jobs endpoint
3. `backend/app/api/v1/jobs_mongodb.py` - Added applications count and full candidate data
4. `backend/app/api/v1/__init__.py` - Switched to MongoDB dashboard
5. `backend/app/schemas/jobs.py` - Updated ApplicationRead schema

### Frontend
1. `frontend/src/features/dashboard/DashboardPage.tsx` - Removed TODO, improved layout
2. `frontend/src/features/jobs/JobsListPage.tsx` - Display actual applications count
3. `frontend/src/features/candidates/CandidatesListPage.tsx` - Fixed org_id parameter and added navigation state
4. `frontend/src/features/candidates/CandidatePreviewPage.tsx` - Added smart back navigation using location state
5. `frontend/src/features/jobs/JobPreviewPage.tsx` - Pass referrer information when navigating to candidates

## Testing

To verify the fixes:

1. **Jobs List Applications Count**: 
   - Create a job and add candidates
   - The applications count in the jobs table should update immediately
   - Refresh the page to verify the count persists

2. **Candidates List**: 
   - Added candidates should appear in the candidates section
   - All candidate details should be visible

3. **Dashboard**: 
   - Active jobs count should reflect actual open jobs
   - All metrics should show real data with percentage changes

4. **Job Preview**: 
   - Click on a job to see all candidate details properly displayed
   - All candidate information should be complete

5. **Back Navigation**:
   - From Jobs → Job Preview → Click on a candidate → Click back arrow
   - Should return to the Job Preview page (not the general candidates list)
   - From Candidates → Click on a candidate → Click back arrow
   - Should return to the Candidates list page

## Technical Details

### Dashboard Metrics Calculation
- Uses MongoDB aggregation to count documents by status and date ranges
- Compares current month vs previous month for percentage changes
- Handles edge cases (division by zero, year boundaries)

### Applications Count
- Counts applications in real-time when listing jobs
- Uses MongoDB `count_documents` for efficiency
- Properly handles ObjectId conversions
- Returns dynamic response instead of strict Pydantic model to include extra fields

### Navigation State Management
- Uses React Router's `location.state` to pass referrer information
- Gracefully falls back to default candidates list if no state is present
- Maintains navigation context across different entry points

### Data Consistency
- All endpoints now use `org_id: "default"` consistently
- Proper ObjectId handling for MongoDB queries
- Maintains data integrity between jobs, candidates, and applications collections
