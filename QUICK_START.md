# Quick Start Guide

## Step 1: Install Dependencies

Open a terminal in the project root directory and run:

```bash
pip install -r requirements.txt
```

## Step 2: Start the Backend Server

### Windows:
Double-click `start_backend.bat` or run:
```bash
cd backend
python app.py
```

### Mac/Linux:
```bash
chmod +x start_backend.sh
./start_backend.sh
```

Or manually:
```bash
cd backend
python3 app.py
```

The backend will start on `http://localhost:5000`

## Step 3: Open the Frontend

### Option 1: Direct File Opening
Simply open `frontend/index.html` in your web browser.

### Option 2: Using a Local Server (Recommended)
```bash
cd frontend
python -m http.server 8000
```
Then navigate to `http://localhost:8000` in your browser.

## Step 4: Use the Application

1. **Register**: Click "Register" and create an account
2. **Login**: Use your credentials to login
3. **Dashboard**: View top 10 cryptocurrencies
4. **Predictions**: Click "Live Predictions" to generate forecasts

## Troubleshooting

- **Backend not starting**: Make sure Python 3.7+ is installed and all dependencies are installed
- **CORS errors**: Ensure the backend is running on port 5000
- **No data showing**: The app will automatically collect data when you first use it
- **Predictions not working**: Make sure to collect data first, then train the model (done automatically)

## Notes

- First-time predictions may take a moment as the system collects data and trains the model
- The model accuracy improves with more historical data
- All data is stored locally in the `crypto_data/` and `predictions/` folders

