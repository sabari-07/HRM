# Jobs List Display Fix

## Issue
After publishing a job, it wasn't appearing in the Jobs list table.

## Root Causes

### 1. Type Mismatches
**Problem:** Frontend Job interface expected `id` and `org_id` as numbers, but MongoDB returns strings.

**Fix:** Updated Job interface to accept `string | number`:
```typescript
interface Job {
  id: string | number;
  org_id: string | number;
  // ... other fields
}
```

### 2. Incorrect org_id Usage
**Problem:** Frontend was trying to use numeric org.id from the organization, but backend expects string "default".

**Fix:** Hardcoded to use "default" as org_id:
```typescript
const orgIdToUse = "default";
const jobsRes = await apiClient.get<Job[]>("/jobs/", {
  params: { org_id: orgIdToUse },
});
```

### 3. API Endpoint Path
**Problem:** GET request was to `/jobs` without trailing slash.

**Fix:** Changed to `/jobs/` with trailing slash for consistency.

### 4. MongoDB Internal Fields
**Problem:** MongoDB returns `_id` and `updated_at` fields that aren't in the JobRead schema, causing validation errors.

**Fix:** Remove these fields before creating JobRead objects:
```python
job["id"] = str(job["_id"])
job.pop("_id", None)
job.pop("updated_at", None)
result.append(JobRead(**job))
```

### 5. Missing Error Handling
**Problem:** Silent failures made debugging difficult.

**Fix:** Added try-catch blocks with detailed error messages in both list and publish endpoints.

## Files Modified

### Frontend
**File:** `frontend/src/features/jobs/JobsListPage.tsx`

Changes:
1. Updated Job interface to accept `string | number` for IDs
2. Changed `orgId` state from `number | null` to `string | number` with default "default"
3. Updated `fetchJobs` to use "default" as org_id
4. Fixed API path to `/jobs/` with trailing slash
5. Updated handler function signatures to accept `string | number`

### Backend
**File:** `backend/app/api/v1/jobs.py`

Changes:
1. **list_jobs endpoint:**
   - Added try-catch with error handling
   - Remove `_id` and `updated_at` before creating JobRead
   - Added detailed error logging

2. **create_job endpoint:**
   - Remove `_id` field before returning JobRead

3. **publish_job endpoint:**
   - Added try-catch with error handling
   - Remove `_id` and `updated_at` before creating JobRead
   - Added detailed error logging

## Testing Steps

1. **Create a job:**
   - Go through all 4 stages of job creation
   - Fill in all required fields
   - Click "Publish"

2. **Verify job appears:**
   - After successful publish, click "Done" or navigate to Jobs page
   - Job should appear in the table with status "open"

3. **Check job details:**
   - Verify all fields display correctly
   - Status should show as "open" with green badge
   - Target date and created date should be formatted properly

4. **Test filtering:**
   - Create multiple jobs
   - Verify all appear in the list
   - Test status filter (open, draft, etc.)

## Expected Behavior

### After Publishing:
1. Job is created with status "draft"
2. Job is immediately published (status changed to "open")
3. Success modal appears
4. User can navigate to Jobs list
5. Job appears in table with:
   - Posting title (clickable)
   - Job title
   - Applications count (0 initially)
   - Status badge (green "open")
   - Department
   - Target hire date
   - Created date
   - Action buttons (Edit, Preview)

### Jobs List Page:
- Fetches all jobs with org_id="default"
- Displays in table sorted by created_at (newest first)
- Shows "No jobs found" message if empty
- All jobs are clickable to view details

## Common Issues

### Jobs not appearing after publish:
1. **Check org_id:** Ensure backend is using "default" consistently
2. **Check MongoDB:** Verify job was actually created with `db.jobs.find({})`
3. **Check console:** Look for API errors in browser console
4. **Check backend logs:** Look for Python errors in terminal

### Type errors:
1. **ID mismatch:** Ensure all ID fields accept `string | number`
2. **Date format:** Ensure dates are ISO strings or Date objects
3. **Missing fields:** Check JobRead schema matches MongoDB document

### API errors:
1. **404 Not Found:** Check endpoint paths have correct trailing slashes
2. **422 Validation Error:** Check all required fields are present
3. **500 Server Error:** Check backend logs for detailed error message

## Debugging Commands

### Check MongoDB for jobs:
```javascript
// In MongoDB shell or Compass
db.jobs.find({})
db.jobs.find({ org_id: "default" })
```

### Test API directly:
```bash
# List jobs
curl -X GET "http://localhost:8000/api/v1/jobs/?org_id=default" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get specific job
curl -X GET "http://localhost:8000/api/v1/jobs/JOB_ID?org_id=default" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Check browser console:
1. Open DevTools (F12)
2. Go to Console tab
3. Look for API request/response logs
4. Check Network tab for failed requests

## Status: ✅ Fixed

Jobs now appear in the list immediately after publishing. The table displays all job information correctly with proper type handling for MongoDB string IDs.
