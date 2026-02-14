@echo off
REM Knowledge Q&A - Setup Script (Windows)
REM This script sets up the development environment

echo 🚀 Setting up Knowledge Q&A App...

REM Install backend dependencies
echo 📦 Installing backend dependencies...
cd backend
call npm install
copy .env.example .env
echo ⚠️  Please edit backend\.env and add your OPENAI_API_KEY
cd ..

REM Install frontend dependencies
echo 📦 Installing frontend dependencies...
cd frontend
call npm install
copy .env.example .env
cd ..

REM Install root dependencies
echo 📦 Installing root dependencies...
call npm install

echo ✅ Setup complete!
echo.
echo 📝 Next steps:
echo 1. Edit backend\.env and add your OpenAI API key
echo 2. Run: npm run dev
echo 3. Open http://localhost:3000
echo.
echo For more details, see README.md
pause
