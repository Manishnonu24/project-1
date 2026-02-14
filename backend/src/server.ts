import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { v4 as uuidv4 } from "uuid";
import sqlite3 from "sqlite3";
import path from "path";
import os from "os";
import { OpenAI } from "openai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb" }));

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Database setup
const dbPath = path.join(os.homedir(), ".knowledge-qa", "db.sqlite");
const dir = path.dirname(dbPath);
if (!require("fs").existsSync(dir)) {
  require("fs").mkdirSync(dir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Error opening database:", err);
  } else {
    console.log("Connected to SQLite database");
    initializeDatabase();
  }
});

// Initialize database schema
function initializeDatabase() {
  db.run(`
    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS queries (
      id TEXT PRIMARY KEY,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      source_doc_id TEXT,
      source_snippet TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (source_doc_id) REFERENCES documents(id)
    )
  `);
}

// Utility function to promisify database operations
function dbRun(sql: string, params: any[] = []): Promise<void> {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve();
    });
  });
}

function dbGet(sql: string, params: any[] = []): Promise<any> {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function dbAll(sql: string, params: any[] = []): Promise<any[]> {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
}

// Routes

// Health check
app.get("/api/health", async (req, res) => {
  try {
    const dbHealth = await new Promise<boolean>((resolve) => {
      db.get("SELECT 1", (err) => {
        resolve(!err);
      });
    });

    let llmHealth = false;
    try {
      await openai.models.list();
      llmHealth = true;
    } catch (err) {
      console.error("LLM health check failed:", err);
    }

    res.json({
      status: "ok",
      backend: "healthy",
      database: dbHealth ? "connected" : "disconnected",
      llm: llmHealth ? "connected" : "disconnected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      backend: "unhealthy",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Upload document
app.post("/api/documents", express.text(), async (req, res) => {
  try {
    const { name, content } = req.body as { name?: string; content?: string };

    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Document name is required" });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({ error: "Document content is required" });
    }

    const id = uuidv4();
    await dbRun("INSERT INTO documents (id, name, content) VALUES (?, ?, ?)", [
      id,
      name.trim(),
      content.trim(),
    ]);

    res.json({ id, name: name.trim() });
  } catch (error) {
    console.error("Error uploading document:", error);
    res.status(500).json({
      error: "Failed to upload document",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Get all documents
app.get("/api/documents", async (req, res) => {
  try {
    const docs = await dbAll(
      "SELECT id, name, created_at FROM documents ORDER BY created_at DESC"
    );
    res.json(docs);
  } catch (error) {
    console.error("Error fetching documents:", error);
    res.status(500).json({ error: "Failed to fetch documents" });
  }
});

// Get single document
app.get("/api/documents/:id", async (req, res) => {
  try {
    const doc = await dbGet("SELECT * FROM documents WHERE id = ?", [
      req.params.id,
    ]);

    if (!doc) {
      return res.status(404).json({ error: "Document not found" });
    }

    res.json(doc);
  } catch (error) {
    console.error("Error fetching document:", error);
    res.status(500).json({ error: "Failed to fetch document" });
  }
});

// Delete document
app.delete("/api/documents/:id", async (req, res) => {
  try {
    await dbRun("DELETE FROM documents WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting document:", error);
    res.status(500).json({ error: "Failed to delete document" });
  }
});

// Ask question
app.post("/api/ask", async (req, res) => {
  try {
    const { question } = req.body as { question?: string };

    if (!question || !question.trim()) {
      return res.status(400).json({ error: "Question is required" });
    }

    // Get all documents
    const docs = await dbAll("SELECT id, name, content FROM documents");

    if (docs.length === 0) {
      return res.status(400).json({
        error: "No documents uploaded yet. Please upload documents first.",
      });
    }

    // Prepare context from documents
    const context = docs
      .map(
        (doc) =>
          `Document: "${doc.name}"\n---\n${doc.content}\n---\n(ID: ${doc.id})`
      )
      .join("\n\n");

    // Call OpenAI API
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant that answers questions based on provided documents. Always cite which document you're referring to and provide specific quotes or references from the content.",
        },
        {
          role: "user",
          content: `Here are the available documents:\n\n${context}\n\nQuestion: ${question}\n\nPlease answer the question based on the documents provided. If the answer is not in the documents, say so clearly.`,
        },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const answer =
      response.choices[0]?.message?.content || "No answer generated";

    // Find which document was used (simple heuristic: check which doc ID is mentioned in the prompt/docs)
    let sourceDocId = docs[0]?.id;
    let sourceSnippet = "";

    // Try to find the most relevant document
    for (const doc of docs) {
      const relevanceScore = (answer.toLowerCase().match(
        new RegExp(doc.name.substring(0, 20).toLowerCase(), "g")
      ) || []).length;

      if (relevanceScore > 0) {
        sourceDocId = doc.id;
        // Extract a snippet from the document that might be relevant
        const lines = doc.content.split("\n");
        sourceSnippet = lines.slice(0, 3).join(" ").substring(0, 200);
        break;
      }
    }

    // Save query
    const queryId = uuidv4();
    await dbRun(
      "INSERT INTO queries (id, question, answer, source_doc_id, source_snippet) VALUES (?, ?, ?, ?, ?)",
      [queryId, question.trim(), answer, sourceDocId, sourceSnippet]
    );

    res.json({
      id: queryId,
      question: question.trim(),
      answer,
      sourceDocId,
      sourceDocName:
        docs.find((d) => d.id === sourceDocId)?.name || "Unknown",
      sourceSnippet,
    });
  } catch (error) {
    console.error("Error processing question:", error);
    res.status(500).json({
      error: "Failed to process question",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Get query history
app.get("/api/queries", async (req, res) => {
  try {
    const queries = await dbAll(
      `SELECT q.id, q.question, q.answer, q.source_doc_id, q.source_snippet, 
              d.name as source_doc_name, q.created_at 
       FROM queries q 
       LEFT JOIN documents d ON q.source_doc_id = d.id 
       ORDER BY q.created_at DESC 
       LIMIT 20`
    );
    res.json(queries);
  } catch (error) {
    console.error("Error fetching queries:", error);
    res.status(500).json({ error: "Failed to fetch query history" });
  }
});

// Error handling middleware
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
);

// Start server
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
