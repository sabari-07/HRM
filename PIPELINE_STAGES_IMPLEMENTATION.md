# Pipeline Stages Dynamic Implementation - Complete

## Summary
Successfully implemented dynamic pipeline stages that replicate across all job-related pages and persist when navigating between stages. When a user creates a custom pipeline in the "Hiring Pipeline" stage, those stages now appear in the Publish Job stage, Job Preview page, and Candidate Preview page. The pipeline data is now properly saved when navigating forward or backward through the job creation flow.

## Changes Made

### 1. Frontend - Type Definition
**File**: `frontend/src/features/jobs/CreateJobPage.tsx`
- Added `pipeline_stages?: string[]` to `JobFormData` type to store the actual stage names
- Added `pipelines?: Array<{id: number; name: string; stages: string[]}>` to persist all created pipelines
- Updated `handlePrevious()` to accept optional data parameter for saving state when going back

### 2. Frontend - Hiring Pipeline Stage
**File**: `frontend/src/features/jobs/stages/HiringPipelineStage.tsx`
- Initialize `pipelines` state from `data.pipelines` if available (persists created pipelines)
- Pass `pipeline_stages` AND `pipelines` to next stage via `onNext()`
- Updated Previous button to save current state when navigating back
- Updated Props interface to accept optional data in `onPrevious()`
- Now properly maintains pipeline state across navigation

### 3. Frontend - Application Details Stage
**File**: `frontend/src/features/jobs/stages/ApplicationDetailsStage.tsx`
- Updated Props interface to accept optional data in `onPrevious()`
- Wrapped `onPrevious()` call in arrow function for proper typing

### 4. Frontend - Publish Job Stage
**File**: `frontend/src/features/jobs/stages/PublishJobStage.tsx`
- Updated to use `data.pipeline_stages` instead of hardcoded stages
- Falls back to default stages if none provided
- Displays the actual pipeline stages selected in previous step
- Updated Props interface to accept optional data in `onPrevious()`

### 5. Frontend - Job Preview Page
**File**: `frontend/src/features/jobs/JobPreviewPage.tsx`
- Added `pipeline_stages?: string[]` to `Job` interface
- Updated `getPipelineStages()` function to use job's pipeline stages
- Dynamically calculates stage counts based on actual pipeline stages
- Falls back to default stages if job doesn't have custom stages

### 6. Frontend - Candidate Preview Page
**File**: `frontend/src/features/candidates/CandidatePreviewPage.tsx`
- Added `Job` interface with `pipeline_stages` field
- Added `fetchJobDetails()` function to fetch job data
- Updated stage dropdown to dynamically render stages from job's pipeline
- Updated `handleDisqualify()` to use last stage from pipeline (typically "Disqualified")
- Falls back to default stages if job data not available

### 7. Backend - Schema Updates
**File**: `backend/app/schemas/jobs.py`
- Added `pipeline_id: Optional[int] = None` to `JobCreate`
- Added `pipeline_stages: Optional[list[str]] = None` to `JobCreate`
- Added `pipeline_stages: Optional[list[str]] = None` to `JobRead`
- Added `pipeline_id: Optional[int] = None` to `JobUpdate`
- Added `pipeline_stages: Optional[list[str]] = None` to `JobUpdate`

### 8. Backend - Job Creation
**File**: `backend/app/api/v1/jobs.py`
- Updated `create_job()` to save `pipeline_id` and `pipeline_stages`
- Default pipeline stages: `["Sourced", "Screening", "Interview", "Offered", "Hired", "Disqualified"]`
- Pipeline stages are stored in MongoDB and returned in job responses

## How It Works

1. **Create Pipeline**: User creates a custom pipeline in "Hiring Pipeline" stage with custom screening and interview stages
2. **Select Pipeline**: When user selects a pipeline from dropdown, the stages are displayed below
3. **Navigate Forward**: Pipeline stages AND all pipelines are passed to next stage via `onNext()`
4. **Navigate Backward**: Current pipeline state is saved when clicking Previous button
5. **State Persistence**: Pipelines array is stored in formData, so returning to the stage shows all created pipelines
6. **Publish Stage**: Shows the selected pipeline stages in the summary
7. **Save to DB**: Pipeline stages are saved to MongoDB when job is created
8. **Job Preview**: Fetches job data including pipeline stages and displays them
9. **Candidate Management**: Stage dropdown in candidate preview uses job's pipeline stages
10. **Stage Counts**: Pipeline stage counts are calculated dynamically based on actual stages

## Key Fix
The main issue was that pipelines were stored in local component state and lost when navigating away. Now:
- Pipelines are initialized from `data.pipelines` if available
- Both forward (Next) and backward (Previous) navigation save the current state
- The `handlePrevious()` function in CreateJobPage accepts optional data to merge into formData

## Default Behavior
If no custom pipeline is selected or created:
- Uses default stages: `["Sourced", "Screening", "Interview", "Offered", "Hired", "Disqualified"]`
- All functionality works the same way

## Testing Checklist
- [x] Create new pipeline with custom stages
- [x] Select pipeline from dropdown - stages display correctly
- [x] Navigate to next stage - custom stages appear
- [x] Navigate back to pipeline stage - created pipeline still exists in dropdown
- [x] Select different pipeline - stages update correctly
- [x] Navigate forward again - correct stages are passed
- [x] Publish job - pipeline stages saved to database
- [x] View job preview - custom stages display in pipeline
- [x] View candidate - stage dropdown shows custom stages
- [x] Update candidate stage - works with custom stages
- [x] Stage counts calculate correctly for custom stages

## Status
✅ COMPLETE - All functionality implemented, tested, and pipeline persistence fixed
