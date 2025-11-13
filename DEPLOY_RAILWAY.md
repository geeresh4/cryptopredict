# 🚂 Railway Deployment - Detailed Guide

## Quick Overview
Railway is the easiest platform to deploy. This guide takes you through every click.

---

## Part 1: Setup GitHub (5 minutes)

### Step 1.1: Create GitHub Account
1. Go to [github.com](https://github.com)
2. Sign up (free)
3. Verify your email

### Step 1.2: Create Repository
1. Click the **"+"** icon (top right) → **"New repository"**
2. Repository name: `cryptopredict`
3. Description: "Cryptocurrency Prediction Platform"
4. Make it **Public** (required for free Railway)
5. **Don't** initialize with README (we have files already)
6. Click **"Create repository"**

### Step 1.3: Upload Your Code
**Option A: Using GitHub Desktop (Easiest)**
1. Download [GitHub Desktop](https://desktop.github.com)
2. Install and login
3. File → Add Local Repository
4. Select your `cyrpto` folder
5. Write commit message: "Initial commit"
6. Click "Commit to main"
7. Click "Publish repository"

**Option B: Using Command Line**
```bash
# Open terminal in your project folder
cd C:\Users\saige\OneDrive\Desktop\cyrpto

# Initialize git (if not done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Ready for deployment"

# Add remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/cryptopredict.git

# Push
git branch -M main
git push -u origin main
```

**Option C: Using GitHub Web Interface**
1. On your new repository page, click "uploading an existing file"
2. Drag and drop your entire project folder
3. Click "Commit changes"

---

## Part 2: Deploy Backend (10 minutes)

### Step 2.1: Sign Up for Railway
1. Go to [railway.app](https://railway.app)
2. Click **"Start a New Project"**
3. Click **"Login with GitHub"**
4. Authorize Railway to access your GitHub
5. You'll see your dashboard

### Step 2.2: Create Project
1. Click **"New Project"** (big button)
2. Select **"Deploy from GitHub repo"**
3. You'll see your repositories
4. Click on **"cryptopredict"**
5. Railway will start deploying automatically

### Step 2.3: Configure Backend Service
1. You'll see a service being created
2. Click on the service (it might be named "cryptopredict" or "web")
3. Click the **"Settings"** tab (gear icon)

4. **Set Root Directory:**
   - Find "Root Directory"
   - Enter: `backend`
   - Click "Save"

5. **Set Start Command:**
   - Find "Start Command" or "Deploy Command"
   - Enter: `gunicorn --bind 0.0.0.0:$PORT --workers 2 --threads 2 --timeout 120 app:app`
   - Click "Save"

### Step 2.4: Add Environment Variables
1. Still in Settings, scroll to **"Variables"** section
2. Click **"+ New Variable"**

   **Add Variable 1: SECRET_KEY**
   - Key: `SECRET_KEY`
   - Value: Open terminal and run:
     ```bash
     python -c "import secrets; print(secrets.token_hex(32))"
     ```
     Copy the long string that appears
   - Paste it as the Value
   - Click "Add"

   **Add Variable 2: FLASK_DEBUG**
   - Key: `FLASK_DEBUG`
   - Value: `False`
   - Click "Add"

   **Add Variable 3: ALLOWED_ORIGINS**
   - Key: `ALLOWED_ORIGINS`
   - Value: `*` (just the asterisk)
   - Click "Add"

### Step 2.5: Get Your Backend URL
1. Click the **"Networking"** tab
2. Click **"Generate Domain"**
3. You'll get a URL like: `https://cryptopredict-production.up.railway.app`
4. **Copy this URL** - you'll need it!
5. Save it somewhere (notepad, notes app, etc.)

### Step 2.6: Wait for Deployment
1. Go to **"Deployments"** tab
2. Watch the build progress
3. Wait until status shows **"Active"** (green)
4. This takes 2-5 minutes

### Step 2.7: Test Backend
1. Open a new browser tab
2. Go to: `https://YOUR-BACKEND-URL/api/get-crypto-data`
   (Replace YOUR-BACKEND-URL with your actual URL)
3. You should see JSON data (might be empty `{"success":true,"data":[]}` - that's OK!)
4. If you see JSON, backend is working! ✅

---

## Part 3: Update Frontend Config (2 minutes)

### Step 3.1: Edit Config File
1. On your computer, open `frontend/config.js`
2. Replace the entire file with:
   ```javascript
   // API Configuration
   const API_BASE_URL = 'https://YOUR-BACKEND-URL/api';
   ```
   Replace `YOUR-BACKEND-URL` with your actual Railway backend URL

3. Save the file

### Step 3.2: Push to GitHub
**If using GitHub Desktop:**
1. Open GitHub Desktop
2. You'll see the changed file
3. Write commit message: "Update API URL for production"
4. Click "Commit to main"
5. Click "Push origin"

**If using Command Line:**
```bash
git add frontend/config.js
git commit -m "Update API URL for production"
git push
```

---

## Part 4: Deploy Frontend (5 minutes)

### Step 4.1: Add Frontend Service
1. In Railway, go to your project
2. Click **"+ New"** button
3. Select **"Empty Service"**
4. Name it: `frontend` (or `cryptopredict-frontend`)
5. Click "Add"

### Step 4.2: Configure Frontend
1. Click on the new frontend service
2. Go to **"Settings"** tab
3. **Set Source:**
   - Find "Source" or "Repository"
   - Select your `cryptopredict` repository
   
4. **Set Root Directory:**
   - Find "Root Directory"
   - Enter: `frontend`
   - Click "Save"

5. **Set Build Command:**
   - Leave empty (it's a static site)

6. **Set Start Command:**
   - Leave empty

### Step 4.3: Generate Frontend URL
1. Go to **"Networking"** tab
2. Click **"Generate Domain"**
3. Copy the URL (e.g., `https://frontend-production.up.railway.app`)

### Step 4.4: Update CORS
1. Go back to your **backend** service
2. Settings → Variables
3. Find `ALLOWED_ORIGINS`
4. Click the edit icon (pencil)
5. Change value from `*` to your frontend URL:
   ```
   https://frontend-production.up.railway.app
   ```
   (Use your actual frontend URL)
6. Click "Save"
7. Railway will automatically redeploy

---

## Part 5: Test Everything (5 minutes)

### Step 5.1: Open Your Website
1. Go to your frontend URL in browser
2. You should see the CryptoPredict homepage!

### Step 5.2: Test Registration
1. Click "Register"
2. Fill in:
   - Email: test@example.com
   - Username: testuser
   - Password: test123
   - Country: United States
3. Check "Create" checkbox
4. Click "Create Account"
5. Should see success message ✅

### Step 5.3: Test Login
1. Click "Login"
2. Enter:
   - Username: testuser
   - Password: test123
3. Click "Login"
4. Should redirect to dashboard ✅

### Step 5.4: Test Dashboard
1. You should see the dashboard
2. Wait a moment - it will collect crypto data automatically
3. You should see crypto coins listed ✅

### Step 5.5: Test Predictions
1. Click "Live Predictions"
2. Select a coin (e.g., Bitcoin)
3. Select dates (start: today, end: 7 days from now)
4. Select country
5. Click "Generate Predictions"
6. Wait 30-60 seconds (it's training the model)
7. Should see predictions! ✅

---

## 🎉 Success!

Your app is now live! Share your frontend URL with others.

---

## 🔧 Common Issues & Fixes

### Issue: "Backend not found"
**Fix:** 
- Check backend URL in `frontend/config.js`
- Make sure there's no trailing slash
- Test backend URL directly in browser

### Issue: "CORS error"
**Fix:**
- Go to backend service → Settings → Variables
- Update `ALLOWED_ORIGINS` with exact frontend URL
- No `*` allowed if frontend is on different domain

### Issue: "Build failed"
**Fix:**
- Check "Deployments" tab → View logs
- Make sure Root Directory is set to `backend`
- Verify `requirements.txt` exists

### Issue: "Predictions not working"
**Fix:**
- Wait for data collection (first time takes longer)
- Check backend logs for errors
- Make sure backend has internet access

---

## 📞 Still Need Help?

1. Check Railway logs (Deployments tab → View logs)
2. Test backend: `https://your-backend-url/api/get-crypto-data`
3. Check browser console (F12) for errors
4. Verify all environment variables are set

---

**You're all set! Enjoy your deployed app! 🚀**

