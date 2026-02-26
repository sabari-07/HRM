#!/usr/bin/env python3
"""
Verification script to check ComplexSpot.io implementation status
"""

import os
import sys
from pathlib import Path

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def check_file_exists(filepath, description):
    """Check if a file exists"""
    if Path(filepath).exists():
        print(f"{Colors.GREEN}✓{Colors.END} {description}: {filepath}")
        return True
    else:
        print(f"{Colors.RED}✗{Colors.END} {description}: {filepath} (MISSING)")
        return False

def check_directory_exists(dirpath, description):
    """Check if a directory exists"""
    if Path(dirpath).is_dir():
        print(f"{Colors.GREEN}✓{Colors.END} {description}: {dirpath}")
        return True
    else:
        print(f"{Colors.RED}✗{Colors.END} {description}: {dirpath} (MISSING)")
        return False

def check_file_contains(filepath, search_text, description):
    """Check if a file contains specific text"""
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            if search_text in content:
                print(f"{Colors.GREEN}✓{Colors.END} {description}")
                return True
            else:
                print(f"{Colors.RED}✗{Colors.END} {description} (NOT FOUND)")
                return False
    except FileNotFoundError:
        print(f"{Colors.RED}✗{Colors.END} {description} (FILE NOT FOUND)")
        return False

def main():
    print(f"\n{Colors.BLUE}{'='*60}{Colors.END}")
    print(f"{Colors.BLUE}ComplexSpot.io Implementation Verification{Colors.END}")
    print(f"{Colors.BLUE}{'='*60}{Colors.END}\n")

    total_checks = 0
    passed_checks = 0

    # Backend Structure
    print(f"\n{Colors.YELLOW}Backend Structure:{Colors.END}")
    backend_files = [
        ("backend/app/main.py", "Main application file"),
        ("backend/app/core/config.py", "Configuration"),
        ("backend/app/core/database.py", "Database setup"),
        ("backend/app/core/auth.py", "Authentication"),
        ("backend/app/core/security.py", "Security utilities"),
        ("backend/app/core/email.py", "Email service"),
        ("backend/app/core/storage.py", "File storage"),
        ("backend/requirements.txt", "Python dependencies"),
        ("backend/alembic.ini", "Alembic configuration"),
        ("backend/alembic/env.py", "Alembic environment"),
        ("backend/.env.example", "Environment variables example"),
    ]
    
    for filepath, desc in backend_files:
        total_checks += 1
        if check_file_exists(filepath, desc):
            passed_checks += 1

    # Backend API Endpoints
    print(f"\n{Colors.YELLOW}Backend API Endpoints:{Colors.END}")
    api_files = [
        ("backend/app/api/v1/__init__.py", "API router"),
        ("backend/app/api/v1/auth.py", "Authentication endpoints"),
        ("backend/app/api/v1/orgs.py", "Organization endpoints"),
        ("backend/app/api/v1/jobs.py", "Jobs endpoints"),
        ("backend/app/api/v1/tasks.py", "Tasks endpoints"),
        ("backend/app/api/v1/dashboard.py", "Dashboard endpoints"),
        ("backend/app/api/v1/setup.py", "Setup endpoints"),
        ("backend/app/api/v1/reports.py", "Reports endpoints"),
        ("backend/app/api/v1/activity_logs.py", "Activity logs endpoints"),
        ("backend/app/api/v1/notifications.py", "Notifications endpoints"),
        ("backend/app/api/v1/career.py", "Career page endpoints"),
        ("backend/app/api/v1/uploads.py", "File upload endpoints"),
    ]
    
    for filepath, desc in api_files:
        total_checks += 1
        if check_file_exists(filepath, desc):
            passed_checks += 1

    # Backend Models
    print(f"\n{Colors.YELLOW}Backend Database Models:{Colors.END}")
    model_files = [
        ("backend/app/models/__init__.py", "Models init"),
        ("backend/app/models/user.py", "User models"),
        ("backend/app/models/job.py", "Job models"),
        ("backend/app/models/task.py", "Task models"),
        ("backend/app/models/setup.py", "Setup models"),
        ("backend/app/models/activity.py", "Activity models"),
    ]
    
    for filepath, desc in model_files:
        total_checks += 1
        if check_file_exists(filepath, desc):
            passed_checks += 1

    # Check for email integration
    print(f"\n{Colors.YELLOW}Email Integration:{Colors.END}")
    total_checks += 1
    if check_file_contains("backend/app/api/v1/auth.py", "EmailService.send_verification_email", 
                          "Email verification sending"):
        passed_checks += 1
    
    total_checks += 1
    if check_file_contains("backend/app/api/v1/auth.py", "EmailService.send_password_reset_email", 
                          "Password reset email sending"):
        passed_checks += 1

    total_checks += 1
    if check_file_contains("backend/app/api/v1/auth.py", "resend-verification-code", 
                          "Resend verification code endpoint"):
        passed_checks += 1

    # Check for file upload integration
    print(f"\n{Colors.YELLOW}File Upload Integration:{Colors.END}")
    total_checks += 1
    if check_file_contains("backend/app/api/v1/__init__.py", "uploads", 
                          "Uploads router included"):
        passed_checks += 1

    # Frontend Structure
    print(f"\n{Colors.YELLOW}Frontend Structure:{Colors.END}")
    frontend_files = [
        ("frontend/package.json", "Package configuration"),
        ("frontend/vite.config.ts", "Vite configuration"),
        ("frontend/tsconfig.json", "TypeScript configuration"),
        ("frontend/src/main.tsx", "Main entry point"),
        ("frontend/src/App.tsx", "App component"),
        ("frontend/src/router.tsx", "Router configuration"),
    ]
    
    for filepath, desc in frontend_files:
        total_checks += 1
        if check_file_exists(filepath, desc):
            passed_checks += 1

    # Frontend Features
    print(f"\n{Colors.YELLOW}Frontend Features:{Colors.END}")
    feature_dirs = [
        ("frontend/src/features/auth", "Authentication"),
        ("frontend/src/features/dashboard", "Dashboard"),
        ("frontend/src/features/jobs", "Jobs"),
        ("frontend/src/features/tasks", "Tasks"),
        ("frontend/src/features/setup", "Setup"),
        ("frontend/src/features/reports", "Reports"),
        ("frontend/src/features/activityLogs", "Activity Logs"),
        ("frontend/src/features/notifications", "Notifications"),
        ("frontend/src/features/career", "Career Page"),
    ]
    
    for dirpath, desc in feature_dirs:
        total_checks += 1
        if check_directory_exists(dirpath, desc):
            passed_checks += 1

    # Database Migration
    print(f"\n{Colors.YELLOW}Database Migration:{Colors.END}")
    total_checks += 1
    if check_directory_exists("backend/alembic/versions", "Migration versions directory"):
        passed_checks += 1

    # Documentation
    print(f"\n{Colors.YELLOW}Documentation:{Colors.END}")
    doc_files = [
        ("README.md", "Main README"),
        ("IMPLEMENTATION_STATUS.md", "Implementation status"),
    ]
    
    for filepath, desc in doc_files:
        total_checks += 1
        if check_file_exists(filepath, desc):
            passed_checks += 1

    # Summary
    print(f"\n{Colors.BLUE}{'='*60}{Colors.END}")
    print(f"{Colors.BLUE}Verification Summary{Colors.END}")
    print(f"{Colors.BLUE}{'='*60}{Colors.END}")
    
    percentage = (passed_checks / total_checks) * 100
    
    if percentage == 100:
        color = Colors.GREEN
        status = "EXCELLENT"
    elif percentage >= 90:
        color = Colors.GREEN
        status = "VERY GOOD"
    elif percentage >= 75:
        color = Colors.YELLOW
        status = "GOOD"
    else:
        color = Colors.RED
        status = "NEEDS WORK"
    
    print(f"\nTotal Checks: {total_checks}")
    print(f"Passed: {color}{passed_checks}{Colors.END}")
    print(f"Failed: {Colors.RED}{total_checks - passed_checks}{Colors.END}")
    print(f"Success Rate: {color}{percentage:.1f}%{Colors.END}")
    print(f"Status: {color}{status}{Colors.END}\n")

    # Recommendations
    if percentage < 100:
        print(f"{Colors.YELLOW}Recommendations:{Colors.END}")
        print("1. Review missing files and create them")
        print("2. Check IMPLEMENTATION_STATUS.md for detailed feature status")
        print("3. Run backend: cd backend && uvicorn app.main:app --reload")
        print("4. Run frontend: cd frontend && npm run dev")
        print("5. Configure .env file with your settings\n")

    return 0 if percentage == 100 else 1

if __name__ == "__main__":
    sys.exit(main())
