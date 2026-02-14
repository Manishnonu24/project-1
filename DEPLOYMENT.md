# Deployment Guide

## Quick Deployment Options

### Option 1: Railway.app (Recommended)

1. **Create account** at https://railway.app
2. **Connect GitHub repo**:
   - Click "New Project"
   - Select "Deploy from GitHub"
   - Authorize and select your repository
3. **Set environment variables**:
   - Go to project settings
   - Add `OPENAI_API_KEY` variable
   - Add `REACT_APP_API_URL` = `https://yourdomain.railway.app/api`
4. **Configure services**:
   - Railway will auto-detect Dockerfile
   - Add frontend and backend as separate services
5. **Deploy**:
   - Push to GitHub - automatic deployment starts
   - Your app will be live in ~5-10 minutes

### Option 2: Docker Hub + Any Cloud Provider

1. **Build Docker image**:
   ```bash
   docker build -t username/knowledge-qa:latest .
   docker push username/knowledge-qa:latest
   ```

2. **Deploy on cloud**:
   - AWS ECS, Google Cloud Run, Azure Container Instances, etc.
   - Pull image and run with environment variables

### Option 3: Vercel (Frontend only) + Railway (Backend)

1. **Deploy Frontend on Vercel**:
   ```bash
   npm install -g vercel
   cd frontend
   vercel
   ```

2. **Deploy Backend on Railway**:
   - Follow Railway steps above but select only backend

3. **Connect them**:
   - Set `REACT_APP_API_URL` to Railway backend URL in Vercel deployment

## Environment Variables Required

### Backend
```
OPENAI_API_KEY=sk-...
PORT=5000
```

### Frontend
```
REACT_APP_API_URL=https://api.yourdomain.com/api
```

## Keeping App Live

- Railway: Automatic (scales to free tier)
- Docker: Use Docker Hub + cloud provider
- Vercel: Free tier includes Hobby projects

## Cost Estimation

- Railway: $5/month (includes compute + database)
- Vercel Frontend: Free
- OpenAI API: ~$10-20/month depending on usage
- **Total: $15-25/month**

## Troubleshooting Deployment

### App crashes on startup
- Check logs: `railway logs` or provider logs
- Verify `OPENAI_API_KEY` is set
- Ensure Python/Node dependencies are installed

### Can't connect to OpenAI
- Verify API key is correct
- Check quota on OpenAI account
- Ensure API key has access to gpt-3.5-turbo model

### Frontend can't reach backend
- Check `REACT_APP_API_URL` is correct
- Verify CORS is enabled (it is in main.py)
- Check backend is running and accessible

### Database errors
- For local SQLite: ensure write permissions
- Database file: `~/.knowledge-qa/db.sqlite`
- Reset database by deleting file (will recreate on startup)
