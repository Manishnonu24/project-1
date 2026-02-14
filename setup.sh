#!/bin/bash

# Knowledge Q&A - Setup Script
# This script sets up the development environment

set -e

echo "🚀 Setting up Knowledge Q&A App..."

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed"
    echo "Please install Python 3.9+ from https://www.python.org/"
    exit 1
fi

# Setup backend
echo "📦 Setting up Python backend..."
cd backend
if [ ! -f .env ]; then
    cp .env.example .env
fi
pip install -r requirements.txt
echo "✅ Backend setup complete"
echo "⚠️  Please edit backend/.env and add your OPENAI_API_KEY"
cd ..

# Setup frontend
echo "📦 Installing frontend dependencies..."
cd frontend
if [ ! -d node_modules ]; then
    npm install
fi
if [ ! -f .env ]; then
    cp .env.example .env
fi
cd ..

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

echo ""
echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Edit backend/.env and add your OpenAI API key"
echo "2. Run: npm run dev"
echo "3. Open http://localhost:3000"
echo ""
echo "For more details, see README.md"
