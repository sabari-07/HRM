@echo off
echo Fixing bcrypt compatibility issue...
echo.

echo Step 1: Uninstalling bcrypt and passlib...
pip uninstall bcrypt passlib -y

echo.
echo Step 2: Installing bcrypt 4.0.1...
pip install bcrypt==4.0.1

echo.
echo Step 3: Installing passlib with bcrypt support...
pip install passlib[bcrypt]

echo.
echo Done! Please restart your backend server.
echo Run: uvicorn app.main:app --reload
pause
