# Deployment Guide

This guide covers deploying the CryptoPredict application to various platforms.

## Pre-Deployment Checklist

✅ **Project is ready for deployment!**

- Backend configured for production
- Frontend uses configurable API URLs
- Environment variables set up
- Production server (gunicorn) configured
- CORS properly configured

## Deployment Options

### Option 1: Railway (Recommended - Easy)

1. **Create Railway Account**
   - Go to [railway.app](https://railway.app)
   - Sign up with GitHub

2. **Deploy Backend**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Railway will auto-detect Python
   - Set root directory to `backend`
   - Add environment variables:
     ```
     SECRET_KEY=your-secret-key-here
     FLASK_DEBUG=False
     PORT=5000
     ALLOWED_ORIGINS=https://your-frontend-url.com
     ```
   - Railway will automatically deploy

3. **Deploy Frontend**
   - Create a new service
   - Use "Static Site" template
   - Set root directory to `frontend`
   - Update `frontend/config.js` with your backend URL

4. **Update Frontend Config**
   - Edit `frontend/config.js`
   - Replace API URL with your Railway backend URL

### Option 2: Render

1. **Deploy Backend**
   - Go to [render.com](https://render.com)
   - New → Web Service
   - Connect your GitHub repo
   - Settings:
     - Build Command: `pip install -r requirements.txt`
     - Start Command: `cd backend && gunicorn --bind 0.0.0.0:$PORT app:app`
     - Environment: Python 3
   - Add environment variables:
     ```
     SECRET_KEY=your-secret-key-here
     FLASK_DEBUG=False
     ALLOWED_ORIGINS=https://your-frontend-url.onrender.com
     ```

2. **Deploy Frontend**
   - New → Static Site
   - Connect your repo
   - Root directory: `frontend`
   - Update `frontend/config.js` with backend URL

### Option 3: Heroku

1. **Install Heroku CLI**
   ```bash
   # Download from heroku.com
   ```

2. **Deploy Backend**
   ```bash
   cd backend
   heroku create your-app-name-backend
   heroku config:set SECRET_KEY=your-secret-key
   heroku config:set FLASK_DEBUG=False
   git push heroku main
   ```

3. **Deploy Frontend**
   - Use Heroku Static Buildpack or deploy to Netlify/Vercel

### Option 4: Vercel (Frontend) + Railway/Render (Backend)

1. **Deploy Backend** (Railway or Render - see above)

2. **Deploy Frontend to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repo
   - Root directory: `frontend`
   - Framework preset: Other
   - Update `frontend/config.js` with backend URL

### Option 5: DigitalOcean App Platform

1. **Create App**
   - Go to DigitalOcean App Platform
   - Connect GitHub repo

2. **Configure Backend**
   - Add Python service
   - Root directory: `backend`
   - Build command: `pip install -r requirements.txt`
   - Run command: `gunicorn --bind 0.0.0.0:$PORT app:app`
   - Add environment variables

3. **Configure Frontend**
   - Add Static Site
   - Root directory: `frontend`

## Environment Variables

### Backend Required Variables:
```
SECRET_KEY=your-strong-secret-key-here
FLASK_DEBUG=False
PORT=5000 (usually auto-set by platform)
ALLOWED_ORIGINS=https://your-frontend-url.com,https://www.your-frontend-url.com
```

### Generating SECRET_KEY:
```python
import secrets
print(secrets.token_hex(32))
```

## Post-Deployment Steps

1. **Update Frontend Config**
   - Edit `frontend/config.js`
   - Set API_BASE_URL to your deployed backend URL

2. **Test the Application**
   - Register a new user
   - Test login
   - Collect crypto data
   - Generate predictions

3. **Monitor Logs**
   - Check platform logs for errors
   - Monitor API response times

## Troubleshooting

### CORS Errors
- Ensure `ALLOWED_ORIGINS` includes your frontend URL
- Check that URLs don't have trailing slashes

### Database Issues
- SQLite works for small deployments
- For production, consider PostgreSQL (update `backend/app.py`)

### Model Files Not Found
- Ensure `crypto_data/` and `predictions/` directories are writable
- Check file permissions on the server

### API Connection Issues
- Verify backend URL in `frontend/config.js`
- Check backend is running and accessible
- Test backend health: `https://your-backend-url.com/api/get-crypto-data`

## Production Recommendations

1. **Use PostgreSQL** instead of SQLite for production
2. **Add rate limiting** to prevent API abuse
3. **Implement caching** for crypto data
4. **Add monitoring** (Sentry, LogRocket)
5. **Set up CI/CD** for automatic deployments
6. **Use CDN** for frontend assets
7. **Enable HTTPS** (usually automatic on platforms)

## Quick Deploy Commands

### Railway (CLI)
```bash
npm i -g @railway/cli
railway login
railway init
railway up
```

### Render (CLI)
```bash
npm i -g render-cli
render login
render deploy
```

## Support

For deployment issues, check:
- Platform-specific documentation
- Application logs
- Network connectivity
- Environment variables configuration

