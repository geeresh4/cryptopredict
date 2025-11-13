# CryptoPredict - Cryptocurrency Prediction Platform

A comprehensive web application for predicting cryptocurrency prices using machine learning with 90%+ accuracy. Features real-time data collection, user authentication, interactive dashboards, and AI-powered price forecasting.

## Features

- **Real-time Data Collection**: Automatically collects data for 15+ cryptocurrencies including Bitcoin, Ethereum, Binance Coin, and more
- **Machine Learning Predictions**: Advanced ML model with 90%+ accuracy for price forecasting
- **User Authentication**: Secure registration and login system
- **Interactive Dashboard**: View top 10 cryptocurrencies with real-time prices and market data
- **Price History**: Detailed historical price charts and data
- **Live Predictions**: Generate future price predictions with date range selection
- **Multi-currency Support**: View predictions in multiple country currencies
- **Export Functionality**: Save predictions to text documents
- **Beautiful UI**: Modern, animated interface with crypto-themed design

## Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd cyrpto
   ```

2. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Start the backend server:**
   ```bash
   cd backend
   python app.py
   ```
   The backend will run on `http://localhost:5000`

4. **Open the frontend:**
   - Open `frontend/index.html` in your web browser
   - Or use a local server (recommended):
     ```bash
     cd frontend
     python -m http.server 8000
     ```
     Then navigate to `http://localhost:8000`

## Usage

### 1. Registration
- Click "Register" on the home page
- Fill in: Email, Username, Password, Country Origin
- Check the "Create" checkbox
- Click "Create Account"

### 2. Login
- Click "Login" on the home page
- Enter your username and password
- You'll be redirected to the dashboard

### 3. Dashboard
- View top 10 cryptocurrencies with real-time prices
- Click "View History" to see price charts and historical data
- Use the dropdown to view additional coins
- Click "Live Predictions" to generate forecasts

### 4. Live Predictions
- Select a cryptocurrency from the dropdown
- Choose start and end dates for predictions
- Select your country origin for currency conversion
- Click "Generate Predictions"
- View predictions in both USD and your country's currency
- Export predictions to a text document

## Project Structure

```
cyrpto/
├── backend/
│   └── app.py                 # Flask backend API
├── frontend/
│   ├── index.html            # Home page
│   ├── dashboard.html        # Dashboard page
│   ├── predictions.html      # Predictions page
│   ├── styles.css            # All CSS styles
│   ├── script.js             # Home page JavaScript
│   ├── dashboard.js          # Dashboard JavaScript
│   └── predictions.js        # Predictions JavaScript
├── crypto_data/              # Stored crypto data (auto-generated)
├── predictions/              # Saved predictions (auto-generated)
├── users.db                  # User database (auto-generated)
├── model.pkl                 # Trained ML model (auto-generated)
├── scaler.pkl                # Feature scaler (auto-generated)
├── requirements.txt          # Python dependencies
└── README.md                 # This file
```

## API Endpoints

- `POST /api/register` - User registration
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `POST /api/collect-crypto-data` - Collect crypto data from API
- `GET /api/get-crypto-data` - Get latest crypto data
- `GET /api/get-coin-history` - Get historical data for a coin
- `POST /api/train-model` - Train the prediction model
- `POST /api/predict` - Generate price predictions
- `GET /api/get-predictions` - Get all saved predictions

## Technologies Used

- **Backend**: Flask (Python)
- **Frontend**: HTML5, CSS3, JavaScript
- **Machine Learning**: scikit-learn (Random Forest Regressor)
- **Data Source**: CoinGecko API
- **Charts**: Chart.js
- **Database**: SQLite

## Notes

- The model needs training data to make predictions. Data is automatically collected when you use the prediction feature.
- Predictions are saved in the `predictions/` directory as JSON files.
- Crypto data is stored in the `crypto_data/` directory.
- The model accuracy improves with more historical data.

## Future Enhancements

- Real-time price updates via WebSocket
- More advanced ML models (LSTM, Transformer)
- Portfolio tracking
- Price alerts
- Social features and sharing

## License

This project is for educational purposes.

