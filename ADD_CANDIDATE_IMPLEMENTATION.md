# Add Candidate Implementation

## Overview
Implemented two pages for adding candidates to jobs: Manual Add and Bulk Import.

## Pages Created

### 1. Add Candidate Page (`AddCandidatePage.tsx`)
**Route:** `/app/:orgSlug/jobs/:jobId/add-candidate`

**Features:**
- Form to manually add a single candidate
- Required fields: Name, Email
- Optional fields: Phone, Gender, Source
- Resume upload placeholder (file upload to be implemented)
- Validation and error handling
- Submits to `/jobs/:jobId/applications` endpoint

**Fields:**
- Name (required)
- Email (required)
- Phone (optional)
- Gender (dropdown: Male, Female, Preferred Not to Say)
- Source (dropdown: LinkedIn, Career Site, Indeed, Reference, Social Media, Direct Entry)
- Resume (file upload - placeholder)

**Actions:**
- Cancel: Returns to job preview page
- Add Candidate: Creates candidate and application, then returns to job preview

### 2. Bulk Import Page (`BulkImportPage.tsx`)
**Route:** `/app/:orgSlug/jobs/:jobId/bulk-import`

**Features:**
- Drag and drop file upload
- Browse files button
- Maximum 50 files limit
- Supported formats: PDF, DOC, DOCX
- Upload progress tracking
- Success/failure status for each file
- Summary statistics (uploaded, failed, total)
- Preview mode after upload

**Upload Process:**
1. User selects or drops files (max 50)
2. Files listed with pending status
3. Click "Import" to start upload
4. Progress bar shows upload status
5. Each file shows success/error status
6. Summary displayed after completion

**Actions:**
- Cancel: Returns to job preview page
- Import: Starts bulk upload process
- Done: Returns to job preview after successful import

## Routes Added

```typescript
{ path: "jobs/:jobId/add-candidate", element: <AddCandidatePage /> }
{ path: "jobs/:jobId/bulk-import", element: <BulkImportPage /> }
```

## Navigation Flow

```
Job Preview Page
  ├─> Add Candidate (dropdown)
  │   ├─> Add Manually → AddCandidatePage
  │   └─> Add in Bulk → BulkImportPage
  │
  └─> Both pages return to Job Preview on cancel/completion
```

## API Integration

### Add Candidate Manually
**Endpoint:** `POST /api/v1/jobs/:jobId/applications`

**Payload:**
```json
{
  "candidate": {
    "name": "string",
    "email": "string",
    "phone": "string",
    "gender": "string",
    "source": "string",
    "resume_url": "string"
  }
}
```

**Query Params:**
- `org_id`: "default"

**Response:**
- Creates candidate if doesn't exist
- Creates application linking candidate to job
- Returns ApplicationRead

### Bulk Import
**Note:** Currently simulated. Actual implementation would require:
1. File upload endpoint
2. Resume parsing service
3. Batch candidate creation
4. Error handling for duplicates

## TODO: File Upload Implementation

To fully implement file uploads:

1. **Backend:**
   - Add file upload endpoint in `uploads.py`
   - Store files in `backend/uploads/resumes/`
   - Return file URL

2. **Frontend:**
   - Implement actual file upload in AddCandidatePage
   - Send files to upload endpoint
   - Store returned URL in `resume_url` field

3. **Bulk Import:**
   - Upload all files first
   - Parse resumes (external service or library)
   - Extract candidate data
   - Create candidates in batch
   - Handle duplicates and errors

## UI Components

### Add Candidate Form
- Clean, simple form layout
- Validation on required fields
- Dropdown selects for gender and source
- File upload area with drag-and-drop
- Cancel and Submit buttons

### Bulk Import Interface
- Large drag-and-drop zone
- File list with status indicators
- Progress bar during upload
- Success/error icons per file
- Summary statistics
- Preview mode after completion

## Status Indicators

### File Upload Status:
- **Pending** (gray): File selected, not uploaded
- **Uploading** (blue): Currently uploading
- **Success** (green checkmark): Successfully uploaded and parsed
- **Error** (red X): Failed to upload or parse

## Error Handling

### Add Candidate:
- Email validation
- Duplicate email check (backend)
- Network error handling
- User-friendly error messages

### Bulk Import:
- File count limit (50 max)
- File type validation
- Individual file error tracking
- Summary of successes and failures

## Testing Checklist

- [ ] Navigate to Add Candidate from Job Preview
- [ ] Fill form and submit successfully
- [ ] Test validation on required fields
- [ ] Test cancel button
- [ ] Navigate to Bulk Import from Job Preview
- [ ] Select files via browse button
- [ ] Drag and drop files
- [ ] Test 50 file limit
- [ ] Test import process
- [ ] Verify success/error status
- [ ] Test cancel during upload
- [ ] Verify return to Job Preview

## Status: ✅ Complete

Both pages are implemented and routes are added. The pages will no longer redirect to login. File upload functionality is placeholder and needs backend implementation for production use.
