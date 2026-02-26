# Quick Start Guide - ComplexSpot.io

## 🚀 Get Started in 5 Minutes

### Step 1: Backend Setup (2 minutes)

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
copy .env.example .env  # Windows
cp .env.example .env    # Linux/Mac

# Run migrations (creates SQLite database)
alembic upgrade head

# Start backend server
uvicorn app.main:app --reload
```

Backend is now running at: **http://localhost:8000**
API Docs: **http://localhost:8000/docs**

### Step 2: Frontend Setup (2 minutes)

Open a new terminal:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend is now running at: **http://localhost:5173**

### Step 3: Test the Application (1 minute)

1. Open browser: **http://localhost:5173**
2. Click "Sign Up"
3. Fill in the form and create an account
4. Check console for verification code (email not configured yet)
5. Enter the code to verify your account
6. Create your organization
7. Start using the platform!

## 📧 Configure Email (Optional)

To enable email notifications:

1. Get Gmail App Password:
   - Go to https://myaccount.google.com/apppasswords
   - Generate a new app password

2. Update `backend/.env`:
```env
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-16-character-app-password
```

3. Restart backend server

## 🗄️ Database Options

### Development (Default - SQLite)
Already configured! Database file: `backend/complex.db`

### Production (PostgreSQL)

1. Install PostgreSQL
2. Create database:
```sql
CREATE DATABASE complexspot_db;
CREATE USER complexspot_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE complexspot_db TO complexspot_user;
```

3. Update `backend/.env`:
```env
DATABASE_URL=postgresql+psycopg2://complexspot_user:your_password@localhost:5432/complexspot_db
```

4. Run migrations:
```bash
cd backend
alembic upgrade head
```

## 📁 File Upload Setup

Files are stored in `backend/uploads/` by default.

For production with AWS S3:

1. Create S3 bucket
2. Get AWS credentials
3. Update `backend/.env`:
```env
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_S3_BUCKET=your-bucket-name
AWS_REGION=us-east-1
```

## 🔍 Verify Installation

Run the verification script:

```bash
python verify_implementation.py
```

Should show: **100% Success Rate**

## 🎯 Next Steps

1. **Explore the API**: http://localhost:8000/docs
2. **Create Jobs**: Navigate to Jobs section
3. **Add Candidates**: Upload resumes and add applications
4. **Manage Tasks**: Create and assign tasks
5. **View Reports**: Check analytics and reports
6. **Customize Setup**: Configure job titles, departments, etc.

## 🐛 Troubleshooting

### Backend won't start
- Check Python version: `python --version` (need 3.10+)
- Verify virtual environment is activated
- Check if port 8000 is available

### Frontend won't start
- Check Node version: `node --version` (need 18+)
- Delete `node_modules` and run `npm install` again
- Check if port 5173 is available

### Database errors
- Delete `backend/complex.db` and run migrations again
- Check DATABASE_URL in `.env`

### Email not working
- Verify SMTP credentials
- Check if 2FA is enabled on Gmail
- Use App Password, not regular password

## 📚 Documentation

- **Full Documentation**: See README.md
- **Implementation Status**: See IMPLEMENTATION_STATUS.md
- **API Reference**: http://localhost:8000/docs (when backend is running)

## 🆘 Need Help?

1. Check the logs in terminal
2. Review IMPLEMENTATION_STATUS.md for feature details
3. Check API documentation at /docs endpoint
4. Review the code comments

## 🎉 You're Ready!

Your ComplexSpot.io platform is now running. Start by:
1. Creating your first job opening
2. Adding candidates
3. Managing the hiring pipeline
4. Tracking tasks and activities

Happy recruiting! 🚀
