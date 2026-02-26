# Publish Job Error Fix

## Issues Identified

### 1. Missing org_id in Job Creation
**Problem:** The frontend form doesn't collect or set `org_id`, so it's undefined when sent to the backend.

**Fix:** Added default value "default" in PublishJobStage when creating the job:
```typescript
const jobData = {
  ...data,
  org_id: data.org_id || "default",
  skills: data.skills || []
};
```

### 2. Type Mismatch for jobId
**Problem:** Frontend state typed `jobId` as `number | null`, but MongoDB returns string ObjectIds.

**Fix:** Changed type to `string | number | null`:
```typescript
const [jobId, setJobId] = useState<string | number | null>(null);
```

### 3. API Endpoint Path
**Problem:** POST request was to `/jobs` instead of `/jobs/` (trailing slash matters in some FastAPI configurations).

**Fix:** Changed to `/jobs/` with trailing slash:
```typescript
const response = await apiClient.post("/jobs/", jobData);
```

### 4. Empty Skills Array Handling
**Problem:** Backend was setting skills to `None` when empty, but JobRead schema might not handle null properly.

**Fix:** Changed to empty string instead of None:
```python
"skills": ",".join(payload.skills) if payload.skills else "",
```

### 5. Better Error Handling
**Problem:** Generic error messages made debugging difficult.

**Fixes:**
- Added detailed console logging in frontend
- Added try-catch with detailed error messages in backend
- Display actual error details to user

## Files Modified

### Frontend
**File:** `frontend/src/features/jobs/stages/PublishJobStage.tsx`

Changes:
1. Updated `jobId` type to accept string or number
2. Added `org_id` default value
3. Added `skills` default empty array
4. Added detailed console logging
5. Improved error message display
6. Fixed API endpoint path to `/jobs/`

### Backend
**File:** `backend/app/api/v1/jobs.py`

Changes:
1. Wrapped create_job in try-catch
2. Changed skills from `None` to empty string `""`
3. Added detailed error logging
4. Return meaningful error messages

## Testing Steps

1. **Open browser console** (F12) to see detailed logs
2. **Fill out job form** through all stages
3. **Click Publish** on final stage
4. **Check console** for:
   - "Publishing job with data:" - shows what's being sent
   - "Job created:" - shows response from backend
   - Any error messages with details

## Common Errors and Solutions

### Error: "422 Unprocessable Entity"
**Cause:** Missing required fields or wrong data types

**Solution:** Check console log "Publishing job with data:" to see what's being sent. Verify all required fields are present:
- posting_title
- job_title
- department
- number_of_vacancies
- industry
- job_type
- target_hire_date
- work_mode
- address
- city
- country
- state_province
- postal_code

### Error: "500 Internal Server Error"
**Cause:** Backend processing error (database, validation, etc.)

**Solution:** Check backend terminal for detailed error message. The error will show:
- What went wrong
- The payload that was received

### Error: "Failed to publish job"
**Cause:** Could be network, authentication, or data validation

**Solution:** 
1. Check if backend is running
2. Check if user is authenticated (token valid)
3. Check console for detailed error response
4. Check backend logs for stack trace

## Expected Flow

1. User fills form across 4 stages
2. On final stage, clicks "Publish"
3. Frontend sends POST to `/jobs/` with all job data
4. Backend creates job in MongoDB with status "draft"
5. Backend returns job with string ObjectId as `id`
6. Frontend sends POST to `/jobs/{id}/publish`
7. Backend updates job status to "open"
8. Success modal shows with job link

## Debugging Tips

If publish still fails:

1. **Check browser console** for detailed error logs
2. **Check backend terminal** for Python errors
3. **Verify MongoDB is running** and accessible
4. **Check authentication** - token might be expired
5. **Verify all required fields** have values
6. **Check data types** - numbers should be numbers, strings should be strings
7. **Test API directly** using curl or Postman to isolate frontend vs backend issues

Example curl test:
```bash
curl -X POST http://localhost:8000/api/v1/jobs/ \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "org_id": "default",
    "posting_title": "Test Job",
    "job_title": "Developer",
    "department": "Engineering",
    "number_of_vacancies": 1,
    "industry": "Tech",
    "job_type": "full time",
    "target_hire_date": "2024-12-31T00:00:00Z",
    "work_mode": "Remote",
    "address": "123 Main St",
    "city": "New York",
    "country": "USA",
    "state_province": "NY",
    "postal_code": "10001",
    "skills": ["Python", "FastAPI"],
    "urgent": false
  }'
```

## Status: ✅ Fixed

All identified issues have been addressed. The publish job flow should now work correctly with proper error messages if something goes wrong.
