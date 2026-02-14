# 🚀 Knowledge Q&A - Quick Start Guide

## ✅ Installation Complete!

All dependencies have been installed successfully:
- **Backend**: FastAPI + Python packages ✅
- **Frontend**: React + npm packages ✅

## 📋 Before Running - IMPORTANT!

### Step 1: Add OpenAI API Key

Your FastAPI backend needs an OpenAI API key to function:

1. Go to https://platform.openai.com/account/api-keys
2. Create a new API key (or use existing one)
3. Copy your API key
4. Open `backend/.env` and replace:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   ```
   with your actual key:
   ```
   OPENAI_API_KEY=sk-proj-XXXXXXXX...
   ```

5. **IMPORTANT**: Never commit `.env` files to Git!

## 🏃 Running the Project

### Option 1: Run Both Services (Recommended)

**Terminal 1 - Backend (FastAPI):**
```bash
cd backend
python main.py
```
Backend will start at: **http://localhost:5000**
- API: http://localhost:5000/api
- Swagger Docs: http://localhost:5000/docs
- ReDoc: http://localhost:5000/redoc

**Terminal 2 - Frontend (React):**
```bash
cd frontend
npm start
```
Frontend will start at: **http://localhost:3000**

### Option 2: Run with npm from Root

From project root:
```bash
npm run dev
```

## 📱 Access the App

Open your browser and go to:
```
http://localhost:3000
```

## 🧪 Test the App

1. **Upload a Document**
   - Go to "Documents" tab
   - Enter document name and content
   - Click "Upload Document"

2. **Ask a Question**
   - Go to "Ask Question" tab
   - Type your question
   - Click "Ask Question"
   - See AI answer with source attribution

3. **Check Health Status**
   - Go to "Status" tab
   - Verify backend, database, and LLM connections

## 🔍 Troubleshooting

### Backend won't start
```
ValueError: OPENAI_API_KEY environment variable not set
```
**Solution**: Add your OpenAI API key to `backend/.env`

### Frontend can't connect to backend
```
Error: Network request failed
```
**Solution**:
1. Make sure backend is running on http://localhost:5000
2. Check that `frontend/.env` has `REACT_APP_API_URL=http://localhost:5000/api`
3. Frontend may need to be restarted after .env changes

### Port already in use

**Backend on different port:**
```bash
cd backend
PORT=5001 python main.py
```
Then update frontend `.env`:
```
REACT_APP_API_URL=http://localhost:5001/api
```

### Module not found errors

**For backend:**
```bash
cd backend
pip install -r requirements.txt
```

**For frontend:**
```bash
cd frontend
npm install --legacy-peer-deps
```

## 📚 Project Structure

```
knowledge-qa-app/
├── backend/
│   ├── main.py              # FastAPI server
│   ├── requirements.txt      # Python packages
│   ├── .env                 # Environment variables (add your OpenAI key here!)
│   └── BACKEND.md            # Backend documentation
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   └── index.css
│   ├── package.json
│   └── .env                 # Frontend config
├── README.md
└── docker-compose.yml       # For Docker deployment
```

## 🌐 API Endpoints (for testing)

Once backend is running, visit http://localhost:5000/docs for interactive API documentation.

- `GET /api/health` - Check system health
- `POST /api/documents` - Upload document (name + content)
- `GET /api/documents` - List all documents
- `DELETE /api/documents/{id}` - Delete document
- `POST /api/ask` - Ask question (returns answer with source)
- `GET /api/queries` - Get question history

## 💡 Next Steps

1. **Add your OpenAI API key** to `backend/.env`
2. **Start the backend** with `python main.py`
3. **Start the frontend** with `npm start` (in different terminal)
4. **Open http://localhost:3000** and start using the app!

## 📖 Documentation

- [README.md](README.md) - Project overview
- [backend/BACKEND.md](backend/BACKEND.md) - Backend details
- [AI_NOTES.md](AI_NOTES.md) - What AI was used for
- [PROMPTS_USED.md](PROMPTS_USED.md) - Prompts used during development
- [ABOUTME.md](ABOUTME.md) - About the developer

---

**Questions?** Check the README.md or BACKEND.md for more details!

**Ready?** Add your OpenAI API key and let's go! 🚀
