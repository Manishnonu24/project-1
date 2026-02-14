import os
import sqlite3
import json
from datetime import datetime
from typing import Optional, List
from pathlib import Path
from uuid import uuid4

from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from openai import OpenAI

# Load environment variables
load_dotenv()

# FastAPI app
app = FastAPI(title="Knowledge Q&A API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize OpenAI client
openai_api_key = os.getenv("OPENAI_API_KEY")
if not openai_api_key:
    raise ValueError("OPENAI_API_KEY environment variable not set")

client = OpenAI(api_key=openai_api_key)

# Database setup
db_dir = Path.home() / ".knowledge-qa"
db_dir.mkdir(exist_ok=True)
db_path = db_dir / "db.sqlite"

def init_database():
    conn = sqlite3.connect(str(db_path))
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS documents (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS queries (
            id TEXT PRIMARY KEY,
            question TEXT NOT NULL,
            answer TEXT NOT NULL,
            source_doc_id TEXT,
            source_snippet TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (source_doc_id) REFERENCES documents(id)
        )
    """)
    
    conn.commit()
    conn.close()

# Initialize database on startup
init_database()

# Pydantic models
class Document(BaseModel):
    id: str
    name: str
    created_at: Optional[str] = None

class DocumentWithContent(BaseModel):
    id: str
    name: str
    content: str
    created_at: Optional[str] = None

class Query(BaseModel):
    id: str
    question: str
    answer: str
    source_doc_id: Optional[str] = None
    source_doc_name: Optional[str] = None
    source_snippet: Optional[str] = None
    created_at: Optional[str] = None

class AskRequest(BaseModel):
    question: str

class AskResponse(BaseModel):
    id: str
    question: str
    answer: str
    sourceDocId: str
    sourceDocName: str
    sourceSnippet: str

class HealthStatus(BaseModel):
    status: str
    backend: str
    database: str
    llm: str
    timestamp: str

# Database helper functions
def get_db():
    return sqlite3.connect(str(db_path))

def dict_from_row(cursor, row):
    """Convert sqlite3 Row to dict"""
    return dict(zip([col[0] for col in cursor.description], row))

# Routes

@app.get("/api/health", response_model=HealthStatus)
async def health():
    """Health check endpoint"""
    try:
        # Check database
        db_health = False
        try:
            conn = get_db()
            cursor = conn.cursor()
            cursor.execute("SELECT 1")
            conn.close()
            db_health = True
        except Exception as e:
            print(f"Database health check failed: {e}")
        
        # Check LLM
        llm_health = False
        try:
            client.models.list()
            llm_health = True
        except Exception as e:
            print(f"LLM health check failed: {e}")
        
        return HealthStatus(
            status="ok",
            backend="healthy",
            database="connected" if db_health else "disconnected",
            llm="connected" if llm_health else "disconnected",
            timestamp=datetime.now().isoformat()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/documents", response_model={"id": str, "name": str})
async def upload_document(name: str = Form(...), content: str = Form(...)):
    """Upload a new document"""
    try:
        if not name or not name.strip():
            raise HTTPException(status_code=400, detail="Document name is required")
        
        if not content or not content.strip():
            raise HTTPException(status_code=400, detail="Document content is required")
        
        doc_id = str(uuid4())
        name = name.strip()
        content = content.strip()
        
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO documents (id, name, content) VALUES (?, ?, ?)",
            (doc_id, name, content)
        )
        conn.commit()
        conn.close()
        
        return {"id": doc_id, "name": name}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error uploading document: {e}")
        raise HTTPException(status_code=500, detail="Failed to upload document")

@app.get("/api/documents", response_model=List[Document])
async def list_documents():
    """Get all documents"""
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, created_at FROM documents ORDER BY created_at DESC")
        rows = cursor.fetchall()
        conn.close()
        
        docs = [
            Document(id=row[0], name=row[1], created_at=row[2])
            for row in rows
        ]
        return docs
    except Exception as e:
        print(f"Error fetching documents: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch documents")

@app.get("/api/documents/{doc_id}", response_model=DocumentWithContent)
async def get_document(doc_id: str):
    """Get a specific document"""
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, content, created_at FROM documents WHERE id = ?", (doc_id,))
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            raise HTTPException(status_code=404, detail="Document not found")
        
        return DocumentWithContent(id=row[0], name=row[1], content=row[2], created_at=row[3])
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching document: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch document")

@app.delete("/api/documents/{doc_id}")
async def delete_document(doc_id: str):
    """Delete a document"""
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM documents WHERE id = ?", (doc_id,))
        conn.commit()
        conn.close()
        
        return {"success": True}
    except Exception as e:
        print(f"Error deleting document: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete document")

@app.post("/api/ask", response_model=AskResponse)
async def ask_question(request: AskRequest):
    """Ask a question about documents"""
    try:
        question = request.question.strip()
        
        if not question:
            raise HTTPException(status_code=400, detail="Question is required")
        
        # Get all documents
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, content FROM documents")
        docs_rows = cursor.fetchall()
        conn.close()
        
        if not docs_rows:
            raise HTTPException(
                status_code=400,
                detail="No documents uploaded yet. Please upload documents first."
            )
        
        docs = [
            {"id": row[0], "name": row[1], "content": row[2]}
            for row in docs_rows
        ]
        
        # Prepare context
        context = "\n\n".join([
            f'Document: "{doc["name"]}"\n---\n{doc["content"]}\n---\n(ID: {doc["id"]})'
            for doc in docs
        ])
        
        # Call OpenAI API
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {
                    "role": "system",
                    "content": "You are a helpful assistant that answers questions based on provided documents. Always cite which document you're referring to and provide specific quotes or references from the content."
                },
                {
                    "role": "user",
                    "content": f"Here are the available documents:\n\n{context}\n\nQuestion: {question}\n\nPlease answer the question based on the documents provided. If the answer is not in the documents, say so clearly."
                }
            ],
            temperature=0.7,
            max_tokens=1000,
        )
        
        answer = response.choices[0].message.content or "No answer generated"
        
        # Find which document was used
        source_doc_id = docs[0]["id"]
        source_doc_name = docs[0]["name"]
        source_snippet = ""
        
        for doc in docs:
            # Simple heuristic: check if document name is mentioned in answer
            doc_name_lower = doc["name"][:20].lower()
            if doc_name_lower in answer.lower():
                source_doc_id = doc["id"]
                source_doc_name = doc["name"]
                lines = doc["content"].split("\n")
                source_snippet = " ".join(lines[:3])[:200]
                break
        
        # Save query
        query_id = str(uuid4())
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO queries (id, question, answer, source_doc_id, source_snippet) VALUES (?, ?, ?, ?, ?)",
            (query_id, question, answer, source_doc_id, source_snippet)
        )
        conn.commit()
        conn.close()
        
        return AskResponse(
            id=query_id,
            question=question,
            answer=answer,
            sourceDocId=source_doc_id,
            sourceDocName=source_doc_name,
            sourceSnippet=source_snippet
        )
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error processing question: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to process question: {str(e)}")

@app.get("/api/queries", response_model=List[Query])
async def get_queries():
    """Get query history (last 20)"""
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT q.id, q.question, q.answer, q.source_doc_id, q.source_snippet, 
                   d.name as source_doc_name, q.created_at 
            FROM queries q 
            LEFT JOIN documents d ON q.source_doc_id = d.id 
            ORDER BY q.created_at DESC 
            LIMIT 20
        """)
        rows = cursor.fetchall()
        conn.close()
        
        queries = [
            Query(
                id=row[0],
                question=row[1],
                answer=row[2],
                source_doc_id=row[3],
                source_snippet=row[4],
                source_doc_name=row[5],
                created_at=row[6]
            )
            for row in rows
        ]
        return queries
    except Exception as e:
        print(f"Error fetching queries: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch query history")

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "name": "Knowledge Q&A API",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/api/health"
    }

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 5000))
    uvicorn.run(app, host="0.0.0.0", port=port)
