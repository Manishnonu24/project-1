# FastAPI Backend - Knowledge Q&A

Modern, fast, and easy-to-use Python backend powered by FastAPI.

## Directory Structure

```
backend/
├── main.py              # Main FastAPI application
├── requirements.txt     # Python dependencies
├── .env.example         # Environment variables template
└── .env                 # Environment variables (created during setup)
```

## Features

- **FastAPI Framework**: Modern, fast Python web framework
- **Async/Await**: Fully async endpoints for better performance
- **Pydantic Models**: Type-safe request/response validation
- **Automatic API Docs**: Built-in Swagger UI at `/docs`
- **SQLite Database**: Local file-based database
- **OpenAI Integration**: GPT-3.5-turbo for Q&A

## Installation & Setup

### Prerequisites
- Python 3.9+
- pip

### Quick Start

```bash
# Install dependencies
pip install -r requirements.txt

# Create and edit .env file
cp .env.example .env
# Add your OPENAI_API_KEY to .env

# Run development server
python main.py

# Or with uvicorn for better control
uvicorn main:app --reload --host 0.0.0.0 --port 5000
```

The API will be available at:
- Main API: `http://localhost:5000/api`
- Swagger UI (Docs): `http://localhost:5000/docs`
- ReDoc (Alternative Docs): `http://localhost:5000/redoc`

## API Endpoints

### Health & Status
- `GET /api/health` - System health check
- `GET /` - API info

### Document Management
- `POST /api/documents` - Upload document
- `GET /api/documents` - List all documents
- `GET /api/documents/{id}` - Get specific document
- `DELETE /api/documents/{id}` - Delete document

### Q&A
- `POST /api/ask` - Ask question
- `GET /api/queries` - Get query history

## Environment Variables

```
OPENAI_API_KEY=your_openai_api_key_here
PORT=5000
```

## Database

SQLite database is automatically created in `~/.knowledge-qa/db.sqlite`

### Schema

**Documents Table**
```sql
CREATE TABLE documents (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

**Queries Table**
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

## Development

### Adding New Endpoints

```python
@app.get("/api/new-endpoint")
async def new_endpoint():
    """Endpoint description"""
    return {"message": "response"}
```

### Testing Endpoints

Use the built-in Swagger UI at `http://localhost:5000/docs`:
1. Click on an endpoint
2. Click "Try it out"
3. Fill in parameters and click "Execute"

### Debugging

Enable debug mode in `main.py`:
```python
app = FastAPI(debug=True)
```

## Performance

FastAPI benefits:
- **Async**: Handles concurrent requests efficiently
- **Validation**: Automatic input validation with Pydantic
- **Documentation**: Auto-generated API docs reduce errors
- **Speed**: One of the fastest Python frameworks

## Deployment

### Docker

```bash
# Build
docker build -f Dockerfile.backend -t knowledge-qa-backend .

# Run
docker run -p 5000:5000 -e OPENAI_API_KEY=your_key knowledge-qa-backend
```

### Cloud Platforms

- **Railway**: Push code, get instant deployment
- **Render**: Similar to Railway, great free tier
- **Heroku**: Traditional Python hosting
- **AWS/GCP/Azure**: More complex but very scalable

## Troubleshooting

### "ModuleNotFoundError"
```bash
pip install -r requirements.txt
```

### "Connection refused" to OpenAI
- Check `OPENAI_API_KEY` is set correctly
- Verify internet connection
- Check OpenAI account has API credits

### Database locked
- Stop the application
- Delete `.knowledge-qa/db.sqlite`
- Restart application

### Port already in use
```bash
# Use different port
uvicorn main:app --port 5001
```

## Dependencies

See `requirements.txt` for complete list:
- **fastapi**: Web framework
- **uvicorn**: ASGI server
- **openai**: OpenAI API client
- **python-dotenv**: Environment variable management
- **pydantic**: Data validation

## Code Structure

- **Imports & Setup** (lines 1-50): FastAPI initialization
- **Database Setup** (lines 51-70): SQLite schema creation
- **Pydantic Models** (lines 71-115): Request/response schemas
- **Route Handlers** (lines 116+): All API endpoints

## Next Steps

1. Add authentication and user accounts
2. Implement vector embeddings for better search
3. Add more document formats (PDF, DOCX)
4. Build admin dashboard
5. Add rate limiting and caching

---

**Built with FastAPI ⚡ + Python 🐍 + OpenAI 🤖**
