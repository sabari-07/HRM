# 🔧 Troubleshooting Guide

## Common Installation Issues and Solutions

### Issue 1: Backend - SQLAlchemy Enum Error ✅ FIXED

**Error**: `TypeError: object of type 'type' has no len()`

**Solution**: Fixed! The Enum definitions in models have been corrected.

Now try running the backend again:
```bash
cd backend
uvicorn app.main:app --reload
```

---

### Issue 2: Frontend - npm command not found

**Error**: `npm : The term 'npm' is not recognized`

**Cause**: Node.js is not installed on your system.

**Solution**: Install Node.js

#### For Windows:

1. **Download Node.js**:
   - Go to: https://nodejs.org/
   - Download the LTS version (recommended)
   - Run the installer

2. **Verify Installation**:
   ```powershell
   node --version
   npm --version
   ```

3. **Restart PowerShell** after installation

4. **Then install frontend dependencies**:
   ```powershell
   cd frontend
   npm install
   ```

#### Alternative: Use Chocolatey (Windows Package Manager)

```powershell
# Install Chocolatey first (if not installed)
# Run PowerShell as Administrator
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Install Node.js
choco install nodejs-lts -y

# Restart PowerShell
# Verify
node --version
npm --version
```

---

### Issue 3: Backend - pip install timeout

**Error**: `Connection timed out while downloading`

**Solutions**:

1. **Use a different mirror**:
   ```bash
   pip install --no-cache-dir --timeout=300 -r requirements.txt
   ```

2. **Install packages one by one**:
   ```bash
   pip install fastapi==0.115.0
   pip install uvicorn[standard]==0.30.6
   pip install SQLAlchemy==2.0.36
   pip install alembic==1.13.3
   pip install psycopg2-binary==2.9.9
   pip install pydantic==2.9.2
   pip install pydantic-settings==2.6.1
   pip install python-jose[cryptography]==3.3.0
   pip install passlib[bcrypt]==1.7.4
   pip install python-multipart==0.0.9
   pip install httpx==0.27.2
   pip install celery==5.4.0
   pip install redis==5.1.0
   ```

3. **Use a different index**:
   ```bash
   pip install -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple
   ```

---

### Issue 4: Backend - File in use error

**Error**: `The process cannot access the file because it is being used by another process`

**Solutions**:

1. **Close any antivirus temporarily**

2. **Run PowerShell as Administrator**

3. **Clear pip cache**:
   ```bash
   pip cache purge
   pip install -r requirements.txt
   ```

---

## ✅ Quick Fix Summary

### For Backend (Already Fixed):

```bash
cd backend
# Activate virtual environment
venv\Scripts\activate
# Try running
uvicorn app.main:app --reload
```

**Expected**: Backend should start successfully now! ✅

### For Frontend (Need Node.js):

```bash
# 1. Install Node.js from https://nodejs.org/
# 2. Restart PowerShell
# 3. Verify installation
node --version
npm --version

# 4. Install dependencies
cd frontend
npm install

# 5. Start frontend
npm run dev
```

---

## 🎯 Step-by-Step Installation (After Fixes)

### Backend:

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
alembic upgrade head
uvicorn app.main:app --reload
```

✅ Backend at: http://localhost:8000

### Frontend:

```bash
# Install Node.js first!
cd frontend
npm install
npm run dev
```

✅ Frontend at: http://localhost:5173

---

## 🆘 Still Having Issues?

### Check Python Version:
```bash
python --version
# Should be 3.10 or higher
```

### Check Node.js Version (after installation):
```bash
node --version
# Should be 18 or higher
```

### Check if ports are available:
```bash
# Check port 8000 (backend)
netstat -ano | findstr :8000

# Check port 5173 (frontend)
netstat -ano | findstr :5173
```

### Kill process if port is in use:
```bash
# Find PID from netstat output
taskkill /PID <PID> /F
```

---

## 📝 Installation Checklist

- [ ] Python 3.10+ installed
- [ ] Node.js 18+ installed
- [ ] Virtual environment created
- [ ] Backend dependencies installed
- [ ] Frontend dependencies installed
- [ ] .env file created
- [ ] Database migrations run
- [ ] Backend running on port 8000
- [ ] Frontend running on port 5173

---

## 🎉 Success Indicators

### Backend Success:
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

### Frontend Success:
```
VITE v6.0.1  ready in XXX ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

---

## 🔗 Useful Links

- **Node.js Download**: https://nodejs.org/
- **Python Download**: https://www.python.org/downloads/
- **FastAPI Docs**: https://fastapi.tiangolo.com/
- **React Docs**: https://react.dev/

---

**Last Updated**: February 24, 2026  
**Status**: Issues Fixed ✅
