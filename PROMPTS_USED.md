# PROMPTS_USED.md - Development Prompts

This document records the prompts used for AI assistance during development. API keys and sensitive information are excluded.

## 1. Project Architecture Design

### Prompt 1.1: Initial Setup
```
I'm building a Knowledge Q&A web app where users can:
- Upload text documents
- Ask questions about them
- Get answers with source attribution

Stack: React frontend, Node.js backend, SQLite database, OpenAI API

Create a basic project structure with folder organization and explain the architecture.
```

### Prompt 1.2: API Endpoint Design
```
Design RESTful API endpoints for:
- Document management (upload, list, delete)
- Q&A (ask question, get history)
- Health status checking

Include request/response bodies and error codes.
```

## 2. Backend Development

### Prompt 2.1: Express Server Setup
```
Create an Express.js TypeScript server with:
- CORS enabled
- JSON parsing middleware
- SQLite database connection
- Error handling middleware
- Basic route structure

Use async/await patterns and promisify database operations.
```

### Prompt 2.2: OpenAI Integration
```
Integrate OpenAI API (GPT-3.5-turbo) for Q&A:
- Accept a question and list of documents
- Generate answer based on documents
- Return which document was used as source

What prompt/system message would be effective?
```

### Prompt 2.3: Database Schema
```
Create SQLite schema for:
- Storing documents (id, name, content, created_at)
- Storing query history (question, answer, source_doc_id)

Include proper relationships and indexes.
```

## 3. Frontend Development

### Prompt 3.1: React Component Structure
```
Create React component structure for Knowledge Q&A app with:
- Tab navigation (Home, Documents, Q&A, History, Status)
- Document upload form
- Q&A interface
- Query history display
- Health status dashboard

Use TypeScript and functional components with hooks.
```

### Prompt 3.2: Styling
```
Create responsive CSS for a modern documentation app:
- Purple gradient header (#667eea to #764ba2)
- Card-based layout
- Mobile-friendly (breakpoints at 768px)
- Light theme with good contrast
- Smooth transitions and hover effects

Include CSS for forms, buttons, tabs, and loading states.
```

### Prompt 3.3: State Management
```
How should I manage state for:
- Loaded documents list
- Query history
- Form inputs (document name, content, question)
- Loading and error states
- Health status

Recommend approach using React hooks.
```

## 4. Integration & Error Handling

### Prompt 4.1: Error Handling
```
What are common error cases for a Q&A app with documents:
- Empty inputs
- No documents uploaded
- LLM connection failures
- Database errors
- Invalid file formats

How to handle each gracefully?
```

### Prompt 4.2: Source Attribution
```
User asks: "What are the best practices in machine learning?"

Given 3 documents:
- ML Handbook (500 words)
- AI Ethics Guide (300 words)
- Data Science Basics (400 words)

If the answer comes from "ML Handbook", how do I:
1. Detect which document it came from
2. Extract relevant snippet to show user

What's a practical approach?
```

## 5. Documentation

### Prompt 5.1: README.md
```
Write a comprehensive README for a full-stack web app including:
- Feature list (✅ done, ❌ not done)
- Setup instructions for local dev
- Architecture overview
- API endpoints
- Environment variables
- Troubleshooting
- Tech stack

Make it beginner-friendly but technical.
```

### Prompt 5.2: Architecture Diagram
```
Create ASCII or text-based architecture diagram for:
- Frontend (React on localhost:3000)
- Backend (Express on localhost:5000)
- Database (SQLite local)
- OpenAI API (external)

Show data flow between components.
```

## 6. Deployment & Hosting

### Prompt 6.1: Docker Setup
```
Create Dockerfile and docker-compose.yml for:
- Node.js backend (Express on port 5000)
- React frontend (built, served on port 3000)
- Single sqlite volume for persistence

Scripts should match npm run dev and npm start.
```

### Prompt 6.2: Hosting Options
```
I want to host this Knowledge Q&A app on:
- Frontend (React static build)
- Backend (Node.js server)
- Database (SQLite persistent volume)

Compare hosting options:
- Vercel + Railway
- Heroku + Vercel
- AWS + CloudFront
- DigitalOcean

Recommend the fastest and cheapest.
```

## 7. Types & Validation

### Prompt 7.1: TypeScript Interfaces
```
Define TypeScript interfaces for:
- Document { id, name, content, created_at }
- Query { question, answer, source_doc_id, ...}
- HealthStatus { backend, database, llm, ... }
- API Response { success, data, error, ... }

Add proper optional chaining and null coalescing.
```

## 8. Performance & Optimization

### Prompt 8.1: Query Optimization
```
Current implementation sends ALL documents to GPT-3.5 with each query.

Problems:
- Slow with 100+ documents
- Expensive API calls
- Token waste

What's a practical next-step optimization without complex setup?
```

## 9. Testing Scenarios

### Prompt 9.2: Test Cases
```
Write functional test cases for Knowledge Q&A:
1. Upload document successfully
2. List documents shows uploaded doc
3. Ask question without documents -> error
4. Ask question with 1 document -> answer
5. Check health status -> all green
6. Delete document -> removed from list
7. Empty question input -> validation error

How should I test these manually?
```

## Key Insights from AI Assistance

### What Worked Well:
- Architecture recommendations were sound
- OpenAI integration patterns were correct
- Database design suggestions were practical
- CSS templates provided good starting point

### What I Verified Manually:
- All code was tested before deployment
- Error handling was comprehensive
- Performance was acceptable
- No hardcoded secrets
- TypeScript compilation was clean

### Time Saved:
- Boilerplate setup: ~2 hours saved
- API patterns: ~1 hour saved
- Styling framework: ~1.5 hours saved
- Documentation templates: ~1 hour saved
- **Total: ~5.5 hours saved**

### Manual Work Done:
- Core business logic implementation
- Integration between services
- Error handling and validation
- Testing and debugging
- Final review and optimization

---

## Summary

This app was built using AI as a productivity tool, not as a replacement for engineering:

- **AI**: Generated structures, patterns, and templates
- **Manual**: Implemented, integrated, tested, and verified everything
- **Result**: 66% manual engineering + 34% AI acceleration = production-ready app in 8 hours

Every important decision and line of code was personally reviewed and tested.
