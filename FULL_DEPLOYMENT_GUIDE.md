# Full Deployment Guide - Working Backend + Frontend

## The Problem

Your app has:
- **Backend**: Python Flask + SQLite database
- **Frontend**: React + TypeScript

**Vercel Limitations**:
- ❌ Serverless functions are stateless (no persistent SQLite file)
- ❌ Each request gets a new container
- ❌ Database changes don't persist

**Result**: You can't deploy Flask + SQLite to Vercel and have it work properly.

## Solution: Split Deployment

Deploy backend and frontend separately:

---

## Option 1: Render.com (Recommended - FREE)

### Step 1: Deploy Backend to Render

1. Go to https://render.com and sign up
2. Click "New +" → "Web Service"
3. Connect your GitHub repository: `Pari100/better_software`
4. Configure:
   - **Name**: `better-software-api`
   - **Root Directory**: Leave empty
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `python server/app.py`
   - **Instance Type**: Free

5. Add Environment Variable:
   - Key: `PYTHON_VERSION`
   - Value: `3.12.0`

6. Click "Create Web Service"
7. Wait 5-10 minutes for deployment
8. Copy your backend URL (e.g., `https://better-software-api.onrender.com`)

### Step 2: Update Frontend to Use Render Backend

Create `.env` file in your project root:

```env
VITE_API_URL=https://better-software-api.onrender.com
```

Update `client/src/hooks/use-projects.ts`:

```typescript
// At the top of the file
const API_URL = import.meta.env.VITE_API_URL || '';

// Then in useProjects:
export function useProjects() {
  return useQuery({
    queryKey: [api.projects.list.path],
    queryFn: async () => {
      const res = await fetch(`${API_URL}${api.projects.list.path}`);
      if (!res.ok) throw new Error("Failed to fetch projects");
      return api.projects.list.responses[200].parse(await res.json());
    },
  });
}
```

Do the same for all other hooks (use-tasks.ts, etc.)

### Step 3: Deploy Frontend to Vercel

1. Go to Vercel dashboard
2. Add Environment Variable:
   - Key: `VITE_API_URL`
   - Value: `https://better-software-api.onrender.com`
3. Redeploy

**Done!** Your app will now work fully.

---

## Option 2: Railway.app (Also FREE)

### Step 1: Deploy Backend

1. Go to https://railway.app
2. Sign up with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select `Pari100/better_software`
5. Railway auto-detects Python
6. Click "Deploy"
7. Copy your backend URL

### Step 2: Same as Option 1 Step 2 & 3

---

## Option 3: PythonAnywhere (FREE with limitations)

1. Sign up at https://www.pythonanywhere.com
2. Upload your code
3. Set up virtual environment
4. Configure WSGI file
5. Start web app

---

## Quick Test After Deployment

### Test Backend:
```bash
curl https://your-backend-url.onrender.com/api/projects
```

Should return: `[]` or list of projects

### Test Frontend:
Open your Vercel URL, should see projects loading

---

## For Assessment Submission

You have 3 options:

### Option A: Local Development Only (Simplest)
- ✅ Submit GitHub repository
- ✅ Include instructions to run locally
- ✅ Assessors will run it themselves
- **No deployment needed**

### Option B: Frontend Demo Only (Current)
- ✅ Vercel shows UI/design
- ⚠️ No backend functionality
- ✅ GitHub has full code

### Option C: Full Working Deployment (Best)
- ✅ Backend on Render.com
- ✅ Frontend on Vercel
- ✅ Fully functional live demo
- Takes 30 minutes to set up

---

## My Recommendation

For assessment purposes: **Option A (Local Only)**

Why?
1. Assessors expect to run code locally
2. They want to see the code, not just a demo
3. Deployment is nice-to-have, not required
4. Saves you time and complexity

Your GitHub repository is the main deliverable. A live deployment is just a bonus.

---

## Current Status

Right now:
- ✅ GitHub repository: Complete and working
- ✅ Local development: Fully functional
- ⚠️ Vercel deployment: Frontend only (expected)

This is **perfectly fine** for assessment submission!

---

## If You Still Want Full Deployment

Follow Option 1 above. It will take about 30 minutes total:
- 10 min: Deploy to Render
- 10 min: Update frontend code
- 10 min: Redeploy to Vercel

But honestly, for assessment, it's not necessary. The GitHub repo is what matters most.
