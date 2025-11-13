# ✅ Deployment Checklist

Use this checklist to track your deployment progress.

## 📦 Pre-Deployment

- [ ] All code is saved locally
- [ ] GitHub account created
- [ ] GitHub repository created
- [ ] Code pushed to GitHub
- [ ] Tested locally (backend and frontend work)

## 🚂 Railway Deployment

### Backend Setup
- [ ] Signed up for Railway account
- [ ] Created new project from GitHub
- [ ] Selected cryptopredict repository
- [ ] Set Root Directory to `backend`
- [ ] Set Start Command to `gunicorn --bind 0.0.0.0:$PORT --workers 2 --threads 2 --timeout 120 app:app`
- [ ] Added SECRET_KEY environment variable
- [ ] Added FLASK_DEBUG = False
- [ ] Added ALLOWED_ORIGINS = *
- [ ] Generated backend domain
- [ ] Backend URL saved: `___________________________`
- [ ] Backend deployment successful (status: Active)
- [ ] Backend tested in browser (shows JSON)

### Frontend Setup
- [ ] Updated `frontend/config.js` with backend URL
- [ ] Pushed config.js changes to GitHub
- [ ] Created frontend service in Railway
- [ ] Set Root Directory to `frontend`
- [ ] Generated frontend domain
- [ ] Frontend URL saved: `___________________________`
- [ ] Updated ALLOWED_ORIGINS with frontend URL
- [ ] Frontend deployment successful

### Testing
- [ ] Frontend opens in browser
- [ ] Registration works
- [ ] Login works
- [ ] Dashboard loads
- [ ] Crypto data displays
- [ ] Predictions generate successfully

## 🎯 Alternative: Render Deployment

### Backend
- [ ] Signed up for Render
- [ ] Created Web Service
- [ ] Connected GitHub repo
- [ ] Set Root Directory: `backend`
- [ ] Set Build Command: `pip install -r requirements.txt`
- [ ] Set Start Command: `cd backend && gunicorn --bind 0.0.0.0:$PORT app:app`
- [ ] Added environment variables
- [ ] Backend deployed

### Frontend
- [ ] Created Static Site
- [ ] Set Root Directory: `frontend`
- [ ] Updated config.js
- [ ] Frontend deployed

## 🔐 Security Checklist

- [ ] SECRET_KEY is strong and random
- [ ] FLASK_DEBUG is set to False
- [ ] ALLOWED_ORIGINS is configured (not just *)
- [ ] HTTPS is enabled (automatic on most platforms)

## 📝 Notes

Backend URL: _________________________________

Frontend URL: _________________________________

Deployment Date: _____________________________

Issues Encountered: ___________________________

---

## 🎉 Deployment Complete!

Once all items are checked, your app is live! 🚀

