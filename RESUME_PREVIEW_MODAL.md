# Resume Preview Modal Implementation

## Feature Overview

Added a resume preview modal that displays candidate resumes in a popup when clicking the resume icon in both the candidates list and job-specific candidates tables.

## Changes Made

### 1. Candidates List Page (`frontend/src/features/candidates/CandidatesListPage.tsx`)

**Added:**
- Resume modal state management (`showResumeModal`, `selectedResumeUrl`)
- `handleViewResume()` function to open the modal with the selected resume
- `closeResumeModal()` function to close the modal
- Full-screen modal component with:
  - Large preview area (90% viewport height)
  - Embedded iframe for resume display
  - "Open in New Tab" button for external viewing
  - Close button
  - Click outside to close functionality
- Enhanced resume icon styling (larger, primary color, hover effect)

### 2. Job Preview Page (`frontend/src/features/jobs/JobPreviewPage.tsx`)

**Added:**
- Same resume modal functionality as candidates list
- Resume modal state management
- `handleViewResume()` and `closeResumeModal()` functions
- Identical modal component for consistency
- FileText icon import from lucide-react
- Enhanced resume icon in the candidates table

## User Experience

### Before:
- Resume column showed a small icon or "View" link
- Clicking opened resume in a new browser tab
- Users had to switch between tabs to view resumes

### After:
- Resume column shows a prominent FileText icon in primary color
- Clicking the icon opens a large modal overlay
- Resume displays in an embedded iframe within the modal
- Users can:
  - View the resume without leaving the page
  - Click "Open in New Tab" if they prefer external viewing
  - Close the modal with the close button or by clicking outside
  - Stay in context while reviewing multiple resumes

## Technical Details

### Modal Features:
- **Full-screen overlay**: Dark semi-transparent background (50% opacity)
- **Large preview area**: 90vh height, max-width 5xl (80rem)
- **Responsive**: Works on all screen sizes with padding
- **Iframe embedding**: Displays PDF, DOC, and other resume formats
- **Click-outside-to-close**: Improves UX by allowing quick dismissal
- **Stop propagation**: Prevents modal from closing when clicking inside content area

### Icon Styling:
- **Size**: 20px (increased from 16px)
- **Color**: Primary blue (#2563eb)
- **Hover effect**: Light primary background on hover
- **Padding**: 8px for better click target

### Modal Layout:
```
┌─────────────────────────────────────┐
│ Resume Preview          [Open] [X]  │ ← Header
├─────────────────────────────────────┤
│                                     │
│                                     │
│         Resume Content              │ ← Iframe
│         (90vh height)               │
│                                     │
│                                     │
└─────────────────────────────────────┘
```

## Files Modified

1. `frontend/src/features/candidates/CandidatesListPage.tsx`
   - Added resume modal state and handlers
   - Added modal component
   - Enhanced resume icon styling

2. `frontend/src/features/jobs/JobPreviewPage.tsx`
   - Added resume modal state and handlers
   - Added modal component
   - Enhanced resume icon styling
   - Added FileText icon import

## Testing

To test the feature:

1. **Candidates List Page**:
   - Navigate to Candidates section
   - Find a candidate with a resume
   - Click the FileText icon in the Resume column
   - Verify modal opens with resume preview
   - Test "Open in New Tab" button
   - Test closing with Close button
   - Test closing by clicking outside modal

2. **Job Preview Page**:
   - Navigate to Jobs → Select a job
   - View candidates for that job
   - Click the FileText icon in the Resume column
   - Verify same modal behavior as above

3. **Edge Cases**:
   - Candidates without resumes should show "-" instead of icon
   - Modal should handle different file formats (PDF, DOC, etc.)
   - Modal should be responsive on mobile devices

## Browser Compatibility

The iframe-based preview works with:
- ✅ PDF files (native browser support)
- ✅ Google Docs/Drive links
- ✅ Most document hosting services
- ⚠️ Some file types may require browser plugins or external viewers

## Future Enhancements

Possible improvements:
- Add download button in modal
- Add print button
- Support for multiple resume versions
- Zoom controls for better readability
- Navigation between candidate resumes without closing modal
- Loading indicator while resume loads
- Error handling for failed resume loads
