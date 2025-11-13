# ⚡ Quick Deploy - 15 Minutes

Fastest way to get your app live!

## 🎯 Railway (Easiest)

### 1. GitHub (3 min)
```
1. Create repo at github.com
2. Upload your code (drag & drop or git push)
```

### 2. Railway Backend (5 min)
```
1. Go to railway.app → Sign up with GitHub
2. New Project → Deploy from GitHub
3. Select your repo
4. Settings → Root Directory: backend
5. Settings → Start Command: gunicorn --bind 0.0.0.0:$PORT --workers 2 --threads 2 --timeout 120 app:app
6. Variables → Add:
   - SECRET_KEY: (run: python -c "import secrets; print(secrets.token_hex(32))")
   - FLASK_DEBUG: False
   - ALLOWED_ORIGINS: *
7. Networking → Generate Domain
8. Copy backend URL
```

### 3. Update Config (2 min)
```
1. Edit frontend/config.js
2. Set: const API_BASE_URL = 'https://YOUR-BACKEND-URL/api';
3. Push to GitHub
```

### 4. Railway Frontend (5 min)
```
1. Railway → + New → Empty Service
2. Settings → Root Directory: frontend
3. Networking → Generate Domain
4. Backend Settings → Variables → ALLOWED_ORIGINS
5. Change to: https://YOUR-FRONTEND-URL
```

### 5. Test (2 min)
```
1. Open frontend URL
2. Register → Login → Test predictions
```

## ✅ Done!

**Total Time: ~15 minutes**

For detailed steps, see `DEPLOY_RAILWAY.md`

---

## 🔑 Generate SECRET_KEY

Run this command:
```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

Example output:
```
22f5bff55553cdc5713d2ce3652c81a417db2d59c0898b939b2d5e19c0aea131
```

Copy this entire string as your SECRET_KEY value.

