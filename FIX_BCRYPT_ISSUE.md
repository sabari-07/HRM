# Fix for Bcrypt Compatibility Issue

## Problem
The bcrypt library version was incompatible with passlib, causing signup errors.

## Solution Applied

### 1. Updated requirements.txt
Added explicit bcrypt version constraint:
```
bcrypt==4.0.1
```

### 2. Updated security.py
- Added explicit bcrypt configuration with rounds=12
- Added password length handling (bcrypt has 72-byte limit)
- If password exceeds 72 bytes, it's hashed with SHA256 first

## Steps to Fix

### Option 1: Reinstall bcrypt (Recommended)
```bash
cd backend
pip uninstall bcrypt passlib -y
pip install bcrypt==4.0.1
pip install passlib[bcrypt]
```

### Option 2: Reinstall all dependencies
```bash
cd backend
pip install -r requirements.txt --upgrade
```

### Option 3: Fresh virtual environment
```bash
cd backend
deactivate  # if venv is active
rmdir /s /q venv  # Windows
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

## Restart the Backend Server
After fixing the dependencies:
```bash
cd backend
uvicorn app.main:app --reload
```

## Verification
Try signing up again. The error should be resolved.

## Technical Details

### Why This Happened
- Newer versions of bcrypt (4.1.0+) changed their internal structure
- passlib was trying to access `bcrypt.__about__.__version__` which no longer exists
- bcrypt also has a 72-byte password limit that wasn't being handled

### What Was Fixed
1. Pinned bcrypt to version 4.0.1 (last stable version with passlib)
2. Added password length handling to prevent the 72-byte error
3. Added explicit bcrypt configuration for better compatibility

### Password Handling
- Passwords under 72 bytes: hashed directly with bcrypt
- Passwords over 72 bytes: first hashed with SHA256, then with bcrypt
- This maintains security while respecting bcrypt's limitations
