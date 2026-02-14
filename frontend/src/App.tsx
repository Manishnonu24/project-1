import React, { useState, useEffect } from "react";
import axios from "axios";
import "./index.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

interface Document {
  id: string;
  name: string;
  created_at: string;
}

interface AskResponse {
  id: string;
  question: string;
  answer: string;
  sourceDocId: string;
  sourceDocName: string;
  sourceSnippet: string;
}

interface Query {
  id: string;
  question: string;
  answer: string;
  source_doc_id?: string;
  source_doc_name?: string;
  source_snippet?: string;
  created_at?: string;
}

interface HealthStatus {
  status: string;
  backend: string;
  database: string;
  llm: string;
  timestamp: string;
}

type Tab = "home" | "documents" | "ask" | "history" | "status";

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [documents, setDocuments] = useState<Document[]>([]);
  const [queries, setQueries] = useState<Query[]>([]);
  const [healthStatus, setHealthStatus] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form states
  const [docName, setDocName] = useState("");
  const [docContent, setDocContent] = useState("");
  const [question, setQuestion] = useState("");
  const [askLoading, setAskLoading] = useState(false);
  const [lastAnswer, setLastAnswer] = useState<AskResponse | null>(null);

  useEffect(() => {
    loadDocuments();
    loadQueries();
    checkHealth();

    const healthInterval = setInterval(checkHealth, 30000);
    return () => clearInterval(healthInterval);
  }, []);

  const checkHealth = async () => {
    try {
      const response = await axios.get<HealthStatus>(`${API_URL}/health`, {
        timeout: 5000,
      });
      setHealthStatus(response.data);
    } catch (err) {
      console.error("Health check failed:", err);
      setHealthStatus({
        status: "error",
        backend: "unhealthy",
        database: "disconnected",
        llm: "disconnected",
        timestamp: new Date().toISOString(),
      });
    }
  };

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const response = await axios.get<Document[]>(`${API_URL}/documents`);
      setDocuments(response.data || []);
      setError(null);
    } catch (err: any) {
      console.error("Failed to load documents:", err);
      setDocuments([]);
      if (
        err.response?.status !== 404 &&
        err.message !== "Network Error"
      ) {
        setError("Failed to load documents. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadQueries = async () => {
    try {
      const response = await axios.get<Query[]>(`${API_URL}/queries`);
      setQueries(response.data || []);
    } catch (err: any) {
      console.error("Failed to load queries:", err);
      setQueries([]);
    }
  };

  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!docName.trim()) {
      setError("Please enter a document name");
      return;
    }

    if (!docContent.trim()) {
      setError("Please enter document content");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const formData = new FormData();
      formData.append("name", docName);
      formData.append("content", docContent);

      await axios.post(`${API_URL}/documents`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSuccess("Document uploaded successfully!");
      setDocName("");
      setDocContent("");
      await loadDocuments();

      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      const message =
        err.response?.data?.detail ||
        err.response?.data?.error ||
        err.message ||
        "Failed to upload document";
      setError(typeof message === "string" ? message : "Failed to upload document");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDocument = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this document?")) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/documents/${id}`);
      setSuccess("Document deleted successfully!");
      await loadDocuments();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      const message =
        err.response?.data?.detail ||
        err.response?.data?.error ||
        "Failed to delete document";
      setError(typeof message === "string" ? message : "Failed to delete document");
    }
  };

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!question.trim()) {
      setError("Please enter a question");
      return;
    }

    if (documents.length === 0) {
      setError("Please upload at least one document first");
      return;
    }

    try {
      setAskLoading(true);
      setError(null);
      setLastAnswer(null);

      const response = await axios.post<AskResponse>(`${API_URL}/ask`, {
        question: question.trim(),
      });

      setLastAnswer(response.data);
      setQuestion("");
      await loadQueries();
    } catch (err: any) {
      const message =
        err.response?.data?.detail ||
        err.response?.data?.error ||
        err.message ||
        "Failed to process question";
      setError(typeof message === "string" ? message : "Failed to process question");
    } finally {
      setAskLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="header">
        <div className="container">
          <h1>📚 Knowledge Q&A</h1>
          <p>Upload documents and ask questions to get answers with source attribution</p>
        </div>
      </div>

      <div className="container">
        <div className="nav-tabs">
          <button
            className={`nav-tab ${activeTab === "home" ? "active" : ""}`}
            onClick={() => setActiveTab("home")}
          >
            Home
          </button>
          <button
            className={`nav-tab ${activeTab === "documents" ? "active" : ""}`}
            onClick={() => setActiveTab("documents")}
          >
            Documents
          </button>
          <button
            className={`nav-tab ${activeTab === "ask" ? "active" : ""}`}
            onClick={() => setActiveTab("ask")}
          >
            Ask Question
          </button>
          <button
            className={`nav-tab ${activeTab === "history" ? "active" : ""}`}
            onClick={() => setActiveTab("history")}
          >
            History
          </button>
          <button
            className={`nav-tab ${activeTab === "status" ? "active" : ""}`}
            onClick={() => setActiveTab("status")}
          >
            Status
          </button>
        </div>

        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        {/* Home Tab */}
        {activeTab === "home" && (
          <div className="card">
            <h2>Welcome to Knowledge Q&A 👋</h2>
            <p style={{ marginTop: "16px", lineHeight: "1.6", color: "#666" }}>
              This app helps you extract insights from your documents using AI.
            </p>

            <h3 style={{ marginTop: "24px", marginBottom: "16px" }}>
              How it works:
            </h3>
            <ol style={{ lineHeight: "1.8", color: "#666", paddingLeft: "20px" }}>
              <li>
                <strong>Upload Documents:</strong> Add text documents to your
                knowledge base
              </li>
              <li>
                <strong>Ask Questions:</strong> Type any question about your
                documents
              </li>
              <li>
                <strong>Get Answers:</strong> AI reads your documents and
                provides answers
              </li>
              <li>
                <strong>See Sources:</strong> Know exactly which document and
                part was used
              </li>
            </ol>

            <h3 style={{ marginTop: "24px", marginBottom: "16px" }}>
              Quick Stats:
            </h3>
            <div style={{ display: "flex", gap: "24px" }}>
              <div>
                <div style={{ fontSize: "28px", fontWeight: "bold", color: "#667eea" }}>
                  {documents.length}
                </div>
                <div style={{ color: "#999", marginTop: "4px" }}>
                  Documents Uploaded
                </div>
              </div>
              <div>
                <div style={{ fontSize: "28px", fontWeight: "bold", color: "#667eea" }}>
                  {queries.length}
                </div>
                <div style={{ color: "#999", marginTop: "4px" }}>Questions Asked</div>
              </div>
            </div>
          </div>
        )}

        {/* Documents Tab */}
        {activeTab === "documents" && (
          <div>
            <div className="card">
              <h2>Upload Document</h2>
              <form onSubmit={handleUploadDocument} style={{ marginTop: "20px" }}>
                <div className="form-group">
                  <label>Document Name *</label>
                  <input
                    type="text"
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    placeholder="e.g., Company Policy, Product Guide"
                    disabled={loading}
                  />
                </div>
                <div className="form-group">
                  <label>Document Content *</label>
                  <textarea
                    value={docContent}
                    onChange={(e) => setDocContent(e.target.value)}
                    placeholder="Paste your document text here..."
                    disabled={loading}
                  />
                </div>
                <button
                  type="submit"
                  className="button"
                  disabled={loading}
                  style={{ width: "100%" }}
                >
                  {loading ? "Uploading..." : "Upload Document"}
                </button>
              </form>
            </div>

            <div className="card">
              <h2>Your Documents ({documents.length})</h2>
              {documents.length === 0 ? (
                <div className="empty-state">
                  <h3>No documents yet</h3>
                  <p>Upload your first document to get started</p>
                </div>
              ) : (
                <div style={{ marginTop: "20px" }}>
                  {documents.map((doc) => (
                    <div key={doc.id} className="document-item">
                      <div>
                        <h3>{doc.name}</h3>
                        <p>
                          Added{" "}
                          {new Date(doc.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="document-actions">
                        <button
                          className="button danger"
                          onClick={() => handleDeleteDocument(doc.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Ask Tab */}
        {activeTab === "ask" && (
          <div>
            <div className="card">
              <h2>Ask a Question</h2>
              {documents.length === 0 ? (
                <div
                  style={{
                    marginTop: "20px",
                    padding: "20px",
                    backgroundColor: "#fef3cd",
                    borderRadius: "4px",
                    color: "#856404",
                  }}
                >
                  ⚠️ Please upload at least one document before asking
                  questions.
                </div>
              ) : (
                <form
                  onSubmit={handleAskQuestion}
                  style={{ marginTop: "20px" }}
                >
                  <div className="form-group">
                    <label>Your Question *</label>
                    <textarea
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Ask anything about your documents..."
                      disabled={askLoading}
                      style={{ minHeight: "100px" }}
                    />
                  </div>
                  <button
                    type="submit"
                    className="button"
                    disabled={askLoading}
                    style={{ width: "100%" }}
                  >
                    {askLoading ? (
                      <>
                        <div className="spinner" style={{ display: "inline-block", width: "20px", height: "20px", marginRight: "10px", borderWidth: "2px" }} />
                        Thinking...
                      </>
                    ) : (
                      "Ask Question"
                    )}
                  </button>
                </form>
              )}

              {lastAnswer && (
                <div style={{ marginTop: "30px" }}>
                  <h3
                    style={{
                      marginBottom: "20px",
                      paddingBottom: "10px",
                      borderBottom: "2px solid #667eea",
                    }}
                  >
                    Answer
                  </h3>
                  <div className="query-result">
                    <div className="question">Q: {lastAnswer.question}</div>
                    <div className="answer">{lastAnswer.answer}</div>
                    {lastAnswer.sourceDocName && (
                      <div className="source">
                        <strong>📖 Source:</strong> {lastAnswer.sourceDocName}
                        {lastAnswer.sourceSnippet && (
                          <div style={{ marginTop: "8px", fontSize: "12px", fontStyle: "italic" }}>
                            "{lastAnswer.sourceSnippet.substring(0, 100)}..."
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* History Tab */}
        {activeTab === "history" && (
          <div className="card">
            <h2>Question History</h2>
            {queries.length === 0 ? (
              <div className="empty-state">
                <h3>No questions yet</h3>
                <p>Ask your first question to see history</p>
              </div>
            ) : (
              <div style={{ marginTop: "20px" }}>
                {queries.map((query) => (
                  <div key={query.id} className="query-result">
                    <div className="question">Q: {query.question}</div>
                    <div className="answer">{query.answer.substring(0, 300)}...</div>
                    {query.source_doc_name && (
                      <div
                        className="source"
                        style={{ marginTop: "12px" }}
                      >
                        <strong>📖 Source:</strong> {query.source_doc_name}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Status Tab */}
        {activeTab === "status" && (
          <div className="card">
            <h2>System Status</h2>
            {healthStatus ? (
              <div style={{ marginTop: "20px" }}>
                <div className="health-status">
                  <div
                    className={`health-item ${
                      healthStatus.backend === "healthy"
                        ? "ok"
                        : "error"
                    }`}
                  >
                    <h4>Backend</h4>
                    <p>{healthStatus.backend}</p>
                  </div>
                  <div
                    className={`health-item ${
                      healthStatus.database === "connected"
                        ? "ok"
                        : "error"
                    }`}
                  >
                    <h4>Database</h4>
                    <p>{healthStatus.database}</p>
                  </div>
                  <div
                    className={`health-item ${
                      healthStatus.llm === "connected"
                        ? "ok"
                        : "error"
                    }`}
                  >
                    <h4>LLM Connection</h4>
                    <p>{healthStatus.llm}</p>
                  </div>
                </div>
                <div
                  style={{
                    marginTop: "20px",
                    padding: "12px",
                    backgroundColor: "#f5f5f5",
                    borderRadius: "4px",
                    fontSize: "13px",
                    color: "#666",
                  }}
                >
                  Last updated:{" "}
                  {new Date(healthStatus.timestamp).toLocaleString()}
                </div>
              </div>
            ) : (
              <div className="loading">
                <div className="spinner" />
                Loading status...
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
