# Deployment Notes

## Important: This is a Full-Stack Application

This project consists of:
- **Backend**: Python Flask API (requires server)
- **Frontend**: React + TypeScript (static files)
- **Database**: SQLite (file-based)

## Deployment Options

### Option 1: Deploy Frontend Only to Vercel (Current Setup)

The current `vercel.json` configuration deploys only the frontend as a static site.

**Limitations**:
- ❌ Backend API will not work
- ❌ No database functionality
- ✅ Frontend UI will display (but without data)

**Use Case**: For showcasing the UI/UX design only

### Option 2: Full-Stack Deployment (Recommended for Assessment)

For a working full-stack application, you need to deploy backend and frontend separately:

#### Backend Deployment Options:

**A) Render.com** (Recommended - Free tier available)
```bash
# 1. Create a new Web Service on Render
# 2. Connect your GitHub repository
# 3. Set build command: pip install -r requirements.txt
# 4. Set start command: python server/app.py
# 5. Add environment variable: PYTHON_VERSION=3.12
```

**B) Railway.app** (Easy deployment)
```bash
# 1. Create new project on Railway
# 2. Connect GitHub repository
# 3. Railway auto-detects Python and Flask
# 4. Deploy automatically
```

**C) PythonAnywhere** (Free tier with limitations)
```bash
# 1. Upload code to PythonAnywhere
# 2. Set up virtual environment
# 3. Configure WSGI file
# 4. Start web app
```

#### Frontend Deployment:

**Vercel** (Current setup - works for static frontend)
```bash
# Already configured with vercel.json
# Just push to GitHub and Vercel will deploy
```

**Update Frontend API URL**:
After deploying backend, update the API URL in your frontend:

```typescript
// In client/src/hooks/use-projects.ts and use-tasks.ts
const API_URL = process.env.VITE_API_URL || 'http://localhost:5000';

// Then fetch from:
fetch(`${API_URL}/api/projects`)
```

Add to `.env`:
```
VITE_API_URL=https://your-backend-url.onrender.com
```

### Option 3: Local Development Only

For assessment purposes, you can run locally:

**Terminal 1 - Backend**:
```bash
cd Simple-Document-Maker
python server/app.py
# Runs on http://localhost:5000
```

**Terminal 2 - Frontend**:
```bash
cd Simple-Document-Maker
npm run dev
# Runs on http://localhost:5173
```

Then share:
- GitHub repository link
- Screenshots/video of working application
- Instructions to run locally

## Current Vercel Deployment

The current Vercel deployment will:
- ✅ Build the React frontend successfully
- ✅ Deploy static files
- ✅ Show the UI
- ❌ API calls will fail (no backend)

## Recommendation for Assessment

Since this is an assessment project, I recommend:

1. **Keep the GitHub repository** as the primary submission
2. **Include clear instructions** to run locally (already in README.md)
3. **Optional**: Deploy frontend to Vercel for UI showcase
4. **Optional**: Deploy backend to Render/Railway for full demo

The assessors will likely:
- Clone your repository
- Run it locally
- Review the code and documentation

A live deployment is nice-to-have but not required for assessment.

## Files Added for Vercel

- `vercel.json` - Vercel configuration (frontend only)
- `@types/node` - TypeScript types for Node.js
- Updated `vite.config.ts` - Build output to `client/dist`

## Next Steps

If you want a fully working deployment:

1. Deploy backend to Render.com (free)
2. Get backend URL (e.g., `https://your-app.onrender.com`)
3. Update frontend to use that URL
4. Redeploy frontend to Vercel

Or simply keep it as a local development project for assessment.
