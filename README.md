# Knowledge Q&A - Private Document Assistant

A modern web application that lets you upload documents and ask questions using AI, with full source attribution.

## 🎯 Features

### Implemented Features ✅
- **Document Management**
  - Upload text documents with custom names
  - View all uploaded documents with timestamps
  - Delete documents as needed
  - Documents stored locally in SQLite database

- **Q&A Interface**
  - Ask natural language questions about your documents
  - Get answers powered by OpenAI GPT-3.5-turbo
  - See which document the answer came from (source attribution)
  - View answer snippets from source documents

- **Query History**
  - View last 20 questions asked
  - Full conversation history with answers

- **System Health Dashboard**
  - Real-time backend status
  - Database connectivity check
  - LLM (OpenAI) connection status
  - Auto-refresh every 30 seconds

- **Error Handling**
  - Validation for empty inputs
  - Clear error messages
  - Graceful handling of missing documents
  - API error feedback

- **Responsive Design**
  - Mobile-friendly UI
  - Works on desktop, tablet, and phone
  - Clean, modern interface with purple gradient theme

### Not Implemented ❌
- Document search/filtering by name
- Advanced document formatting (PDF, Word docs)
- User authentication/accounts
- Document export
- Advanced analytics
- Document editing
- Batch question processing
- Custom LLM model selection

## 📋 Prerequisites

- **Python** 3.9+ and pip
- **Node.js** 16+ and npm (for frontend only)
- **OpenAI API Key** (get one at https://platform.openai.com/account/api-keys)

## 🚀 Quick Start

### Local Development

1. **Clone/Navigate to project:**
   ```bash
   cd path/to/knowledge-qa-app
   ```

2. **Setup Backend:**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env and add your OPENAI_API_KEY
   pip install -r requirements.txt
   ```

3. **Setup Frontend (in another terminal):**
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   ```

4. **Start Both (from root directory):**
   ```bash
   npm run dev
   ```

   This starts:
   - Backend on http://localhost:5000 (FastAPI with uvicorn)
   - Frontend on http://localhost:3000 (React)

   Or run separately:
   ```bash
   # Terminal 1: Backend
   cd backend
   python main.py

   # Terminal 2: Frontend  
   cd frontend
   npm start
   ```

5. **Open in browser:**
   ```
   http://localhost:3000
   ```

### Using Docker

```bash
docker-compose up --build
```

Then open http://localhost:3000

## 📝 Usage Guide

### 1. Upload Documents
- Go to "Documents" tab
- Enter document name (e.g., "Company Handbook")
- Paste your document text
- Click "Upload Document"
- Documents are stored locally and indexed

### 2. Ask Questions
- Go to "Ask Question" tab
- Type your question
- AI reads all documents and answers
- See which document the answer came from
- Answer appears with source attribution

### 3. Check History
- Go to "History" tab
- See all previously asked questions
- Review past answers and their sources

### 4. Monitor Health
- Go to "Status" tab
- Check backend, database, and LLM connection status
- Page auto-refreshes every 30 seconds

## 🏗️ Architecture

```
knowledge-qa-app/
├── backend/              # FastAPI + SQLite
│   ├── main.py           # Main API server
│   ├── requirements.txt   # Python dependencies
│   └── .env.example
├── frontend/             # React + TypeScript
│   ├── src/
│   │   ├── App.tsx       # Main app component
│   │   └── index.css     # Styling
│   └── package.json
├── docker-compose.yml
├── Dockerfile.backend
└── README.md
```

### Backend API Endpoints

- `GET /api/health` - System health status
- `POST /api/documents` - Upload new document
- `GET /api/documents` - List all documents
- `GET /api/documents/:id` - Get specific document
- `DELETE /api/documents/:id` - Delete document
- `POST /api/ask` - Ask a question
- `GET /api/queries` - Get question history

## 🔐 Environment Variables

### Backend (.env)
```
OPENAI_API_KEY=your_openai_api_key_here
PORT=5000
NODE_ENV=development
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## 🧪 How It Works

1. **Upload**: Documents are stored in SQLite database with unique IDs
2. **Index**: When asking a question, all documents are retrieved
3. **Query**: Question + all documents are sent to OpenAI API
4. **Answer**: GPT-3.5-turbo analyzes documents and generates answer
5. **Source**: Document name and snippet shown for transparency

## 📊 Database Schema

### Documents Table
```sql
CREATE TABLE documents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### Queries Table
```sql
CREATE TABLE queries (
  id TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  source_doc_id TEXT,
  source_snippet TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (source_doc_id) REFERENCES documents(id)
)
```

## 🌐 Hosting

The app is configured for easy deployment:

### Vercel (Recommended for Frontend)
```bash
cd frontend
npm run build
vercel deploy
```

### Railway/Render (for Backend)
- Push to GitHub
- Connect repository
- Deploy with environment variables

### Docker
```bash
docker build -t knowledge-qa .
docker run -p 5000:5000 -p 3000:3000 knowledge-qa
```

## 🤖 Tech Stack

- **Frontend**: React 18 + TypeScript + Axios
- **Backend**: FastAPI + Python 3.9+
- **Database**: SQLite 3
- **AI**: OpenAI API (GPT-3.5-turbo)
- **Styling**: Pure CSS (no dependencies)
- **Runtime**: Python + Node.js

## 🐛 Troubleshooting

### "No documents uploaded yet"
- Upload at least one document in the Documents tab before asking questions

### "LLM Connection Failed"
- Check your OpenAI API key is correct
- Verify internet connection
- Check OpenAI account has available API credits

### "Database Connection Error"
- Check write permissions to ~/.knowledge-qa/ directory
- Restart the backend server

### CORS Errors
- Make sure frontend is on localhost:3000 and backend on localhost:5000
- Check that backend has CORS enabled

## 📄 License

MIT

## 👨‍💻 Author

See ABOUTME.md for details

---

**Built with ❤️ using Node.js, React, and AI**
