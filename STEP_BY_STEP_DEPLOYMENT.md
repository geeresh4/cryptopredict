# 🚀 Step-by-Step Deployment Guide

This guide will walk you through deploying CryptoPredict step by step.

## 📋 Prerequisites

- GitHub account (free)
- Email address
- 15-20 minutes

---

## 🎯 Option 1: Railway (Easiest - Recommended)

### Step 1: Prepare Your Code

1. **Make sure all files are saved**
   - All your code should be in the project folder
   - Files should be committed to Git (if using version control)

2. **Create a GitHub Repository** (if you haven't already)
   - Go to [github.com](https://github.com)
   - Click the "+" icon → "New repository"
   - Name it: `cryptopredict` (or any name)
   - Make it **Public** (free tier requirement)
   - Click "Create repository"

3. **Push Your Code to GitHub**
   ```bash
   # If you haven't initialized git yet
   git init
   git add .
   git commit -m "Initial commit - CryptoPredict ready for deployment"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/cryptopredict.git
   git push -u origin main
   ```
   Replace `YOUR_USERNAME` with your GitHub username.

### Step 2: Deploy Backend to Railway

1. **Sign Up for Railway**
   - Go to [railway.app](https://railway.app)
   - Click "Start a New Project"
   - Sign up with GitHub (recommended) or email
   - Authorize Railway to access your GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Find and select your `cryptopredict` repository
   - Click "Deploy Now"

3. **Configure the Service**
   - Railway will auto-detect it's a Python project
   - Click on the service that was created
   - Go to "Settings" tab
   - Set **Root Directory** to: `backend`
   - Set **Start Command** to: `gunicorn --bind 0.0.0.0:$PORT --workers 2 --threads 2 --timeout 120 app:app`

4. **Add Environment Variables**
   - Still in Settings, scroll to "Variables" section
   - Click "New Variable" and add these one by one:
   
   **Variable 1:**
   - Name: `SECRET_KEY`
   - Value: Generate one by running this in terminal:
     ```bash
     python -c "import secrets; print(secrets.token_hex(32))"
     ```
     Copy the output and paste as the value
   
   **Variable 2:**
   - Name: `FLASK_DEBUG`
   - Value: `False`
   
   **Variable 3:**
   - Name: `ALLOWED_ORIGINS`
   - Value: `*` (for now, you can restrict later)
   
   **Variable 4:**
   - Name: `PORT`
   - Value: `5000` (Railway usually sets this automatically, but add it just in case)

5. **Get Your Backend URL**
   - Go to "Settings" → "Networking"
   - Click "Generate Domain"
   - Copy the URL (e.g., `https://your-app-name.up.railway.app`)
   - This is your backend URL! Save it somewhere.

6. **Wait for Deployment**
   - Railway will automatically build and deploy
   - Watch the "Deployments" tab for progress
   - Wait until it says "Active" (usually 2-3 minutes)

7. **Test Your Backend**
   - Open the URL in browser: `https://your-backend-url/api/get-crypto-data`
   - You should see JSON response (might be empty initially, that's OK)

### Step 3: Deploy Frontend to Railway

1. **Add Frontend Service**
   - In your Railway project, click "+ New"
   - Select "Empty Service"
   - Name it: `cryptopredict-frontend`

2. **Configure Frontend**
   - Click on the new service
   - Go to "Settings"
   - Set **Source** to: Your GitHub repo
   - Set **Root Directory** to: `frontend`
   - Set **Build Command** to: (leave empty - it's a static site)
   - Set **Start Command** to: (leave empty)

3. **Update Frontend Config**
   - In your local project, edit `frontend/config.js`
   - Replace the content with:
     ```javascript
     // API Configuration
     const API_BASE_URL = 'https://YOUR-BACKEND-URL/api';
     ```
     Replace `YOUR-BACKEND-URL` with the backend URL you saved earlier
   
   - Commit and push the change:
     ```bash
     git add frontend/config.js
     git commit -m "Update API URL for production"
     git push
     ```

4. **Generate Frontend Domain**
   - In Railway, go to your frontend service
   - Settings → Networking → Generate Domain
   - Copy the frontend URL

5. **Update CORS (Important!)**
   - Go back to your backend service
   - Settings → Variables
   - Edit `ALLOWED_ORIGINS`
   - Set it to your frontend URL (e.g., `https://your-frontend-url.up.railway.app`)
   - Railway will redeploy automatically

6. **Test the Full Application**
   - Open your frontend URL in browser
   - Try registering a user
   - Try logging in
   - Test predictions

---

## 🎯 Option 2: Render (Alternative)

### Step 1: Deploy Backend

1. **Sign Up**
   - Go to [render.com](https://render.com)
   - Sign up with GitHub

2. **Create Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select your repo

3. **Configure Backend**
   - **Name**: `cryptopredict-backend`
   - **Region**: Choose closest to you
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn --bind 0.0.0.0:$PORT --workers 2 --threads 2 --timeout 120 app:app`

4. **Add Environment Variables**
   - Scroll down to "Environment Variables"
   - Add:
     - `SECRET_KEY` = (generate with Python command)
     - `FLASK_DEBUG` = `False`
     - `ALLOWED_ORIGINS` = `*`

5. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment (3-5 minutes)
   - Copy the URL (e.g., `https://cryptopredict-backend.onrender.com`)

### Step 2: Deploy Frontend

1. **Create Static Site**
   - Click "New +" → "Static Site"
   - Connect your GitHub repo

2. **Configure**
   - **Name**: `cryptopredict-frontend`
   - **Root Directory**: `frontend`
   - **Build Command**: (leave empty)
   - **Publish Directory**: `frontend`

3. **Update Config**
   - Edit `frontend/config.js` with backend URL
   - Push to GitHub
   - Render will auto-deploy

4. **Update CORS**
   - Go to backend service
   - Update `ALLOWED_ORIGINS` with frontend URL

---

## 🎯 Option 3: Heroku (Classic Option)

### Step 1: Install Heroku CLI

1. **Download Heroku CLI**
   - Go to [devcenter.heroku.com/articles/heroku-cli](https://devcenter.heroku.com/articles/heroku-cli)
   - Download and install for your OS

2. **Login**
   ```bash
   heroku login
   ```

### Step 2: Deploy Backend

1. **Create Heroku App**
   ```bash
   cd backend
   heroku create cryptopredict-backend
   ```

2. **Set Environment Variables**
   ```bash
   heroku config:set SECRET_KEY=$(python -c "import secrets; print(secrets.token_hex(32))")
   heroku config:set FLASK_DEBUG=False
   heroku config:set ALLOWED_ORIGINS=*
   ```

3. **Deploy**
   ```bash
   git init  # if not already initialized
   heroku git:remote -a cryptopredict-backend
   git add .
   git commit -m "Deploy backend"
   git push heroku main
   ```

4. **Get URL**
   ```bash
   heroku info
   ```
   Copy the web URL

### Step 3: Deploy Frontend

1. **Use Netlify or Vercel for Frontend**
   - Go to [netlify.com](https://netlify.com) or [vercel.com](https://vercel.com)
   - Connect GitHub repo
   - Set publish directory to `frontend`
   - Update `frontend/config.js` with Heroku backend URL

---

## ✅ Post-Deployment Checklist

After deploying, verify:

- [ ] Backend URL is accessible (test in browser)
- [ ] Frontend URL is accessible
- [ ] `frontend/config.js` has correct backend URL
- [ ] CORS is configured correctly
- [ ] Can register a new user
- [ ] Can login
- [ ] Can view dashboard
- [ ] Can generate predictions

---

## 🐛 Troubleshooting

### Backend not starting?
- Check Railway/Render logs
- Verify environment variables are set
- Check that `requirements.txt` is correct

### CORS errors?
- Make sure `ALLOWED_ORIGINS` includes your frontend URL
- No trailing slashes in URLs
- Check browser console for exact error

### Frontend can't connect?
- Verify `frontend/config.js` has correct backend URL
- Test backend URL directly in browser
- Check network tab in browser dev tools

### Predictions not working?
- Make sure backend collected data first
- Check backend logs for errors
- Verify model files are being created

---

## 📞 Need Help?

1. Check platform logs (Railway/Render/Heroku dashboard)
2. Test backend URL directly: `https://your-backend-url/api/get-crypto-data`
3. Check browser console (F12) for frontend errors
4. Verify all environment variables are set

---

## 🎉 Success!

Once deployed, you'll have:
- ✅ Live backend API
- ✅ Live frontend website
- ✅ Working predictions
- ✅ User authentication
- ✅ Real-time crypto data

**Your CryptoPredict app is now live! 🚀**

