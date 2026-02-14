@echo off
REM Knowledge Q&A - Setup Script (Windows)
REM This script sets up the development environment

echo 🚀 Setting up Knowledge Q&A App...

REM Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed or not in PATH
    echo Please install Python 3.9+ from https://www.python.org/
    pause
    exit /b 1
)

REM Setup backend
echo 📦 Setting up Python backend...
cd backend
if exist .env (
    echo ⚠️  .env already exists
) else (
    copy .env.example .env
)
pip install -r requirements.txt
echo ✅ Backend setup complete
echo ⚠️  Please edit backend\.env and add your OPENAI_API_KEY
cd ..

REM Setup frontend
echo 📦 Installing frontend dependencies...
cd frontend
if exist node_modules (
    echo Node modules already exist
) else (
    call npm install
)
if exist .env (
    echo ⚠️  .env already exists
) else (
    copy .env.example .env
)
cd ..

REM Install root dependencies
echo 📦 Installing root dependencies...
call npm install

echo.
echo ✅ Setup complete!
echo.
echo 📝 Next steps:
echo 1. Edit backend\.env and add your OpenAI API key
echo 2. Run: npm run dev
echo 3. Open http://localhost:3000
echo.
echo For more details, see README.md
pause
