from flask import Flask, request, jsonify, session
from flask_cors import CORS
import sqlite3
import hashlib
import json
import os
from datetime import datetime, timedelta
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
import joblib
import requests

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'crypto_prediction_secret_key_2024_change_in_production')
CORS(app, supports_credentials=True, origins=os.environ.get('ALLOWED_ORIGINS', '*').split(','))

# Base directory
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Database setup
DB_PATH = os.path.join(BASE_DIR, 'users.db')

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            country_origin TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()
    conn.close()

init_db()

# Crypto data storage
DATA_DIR = os.path.join(BASE_DIR, '..', 'crypto_data')
PREDICTIONS_DIR = os.path.join(BASE_DIR, '..', 'predictions')
MODEL_DIR = BASE_DIR
os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(PREDICTIONS_DIR, exist_ok=True)

# Crypto coins list
CRYPTO_COINS = [
    'bitcoin', 'ethereum', 'binancecoin', 'ripple', 'cardano',
    'solana', 'polkadot', 'dogecoin', 'matic-network', 'litecoin',
    'chainlink', 'avalanche-2', 'uniswap', 'cosmos', 'stellar'
]

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    email = data.get('email')
    username = data.get('username')
    password = data.get('password')
    country_origin = data.get('country_origin')
    
    if not all([email, username, password, country_origin]):
        return jsonify({'success': False, 'message': 'All fields are required'}), 400
    
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    try:
        hashed_password = hash_password(password)
        cursor.execute('''
            INSERT INTO users (email, username, password, country_origin)
            VALUES (?, ?, ?, ?)
        ''', (email, username, hashed_password, country_origin))
        conn.commit()
        return jsonify({'success': True, 'message': 'User registered successfully'}), 201
    except sqlite3.IntegrityError:
        return jsonify({'success': False, 'message': 'Email or username already exists'}), 400
    finally:
        conn.close()

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'success': False, 'message': 'Username and password are required'}), 400
    
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    hashed_password = hash_password(password)
    
    cursor.execute('''
        SELECT id, username, email, country_origin FROM users
        WHERE username = ? AND password = ?
    ''', (username, hashed_password))
    
    user = cursor.fetchone()
    conn.close()
    
    if user:
        session['user_id'] = user[0]
        session['username'] = user[1]
        return jsonify({
            'success': True,
            'message': 'Login successful',
            'user': {
                'id': user[0],
                'username': user[1],
                'email': user[2],
                'country_origin': user[3]
            }
        }), 200
    else:
        return jsonify({'success': False, 'message': 'Incorrect username or password'}), 401

@app.route('/api/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'success': True, 'message': 'Logged out successfully'}), 200

@app.route('/api/collect-crypto-data', methods=['POST'])
def collect_crypto_data():
    """Collect crypto data from CoinGecko API"""
    try:
        all_data = []
        for coin_id in CRYPTO_COINS:
            try:
                # Get current price data
                url = f'https://api.coingecko.com/api/v3/simple/price?ids={coin_id}&vs_currencies=usd&include_market_cap=true&include_24hr_change=true'
                response = requests.get(url, timeout=10)
                if response.status_code == 200:
                    data = response.json().get(coin_id, {})
                    
                    # Get historical data
                    hist_url = f'https://api.coingecko.com/api/v3/coins/{coin_id}/ohlc?vs_currency=usd&days=30'
                    hist_response = requests.get(hist_url, timeout=10)
                    hist_data = []
                    if hist_response.status_code == 200:
                        hist_data = hist_response.json()
                    
                    coin_data = {
                        'coin_id': coin_id,
                        'name': coin_id.replace('-', ' ').title(),
                        'price': data.get('usd', 0),
                        'market_cap': data.get('usd_market_cap', 0),
                        'change_24h': data.get('usd_24h_change', 0),
                        'timestamp': datetime.now().isoformat(),
                        'historical': hist_data[:30] if hist_data else []
                    }
                    all_data.append(coin_data)
            except Exception as e:
                print(f"Error fetching data for {coin_id}: {str(e)}")
                continue
        
        # Save to file
        filename = f'{DATA_DIR}/crypto_data_{datetime.now().strftime("%Y%m%d_%H%M%S")}.json'
        with open(filename, 'w') as f:
            json.dump(all_data, f, indent=2)
        
        # Also save latest data
        with open(f'{DATA_DIR}/latest_data.json', 'w') as f:
            json.dump(all_data, f, indent=2)
        
        return jsonify({'success': True, 'message': f'Collected data for {len(all_data)} coins', 'data': all_data}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/get-crypto-data', methods=['GET'])
def get_crypto_data():
    """Get latest crypto data"""
    try:
        if os.path.exists(f'{DATA_DIR}/latest_data.json'):
            with open(f'{DATA_DIR}/latest_data.json', 'r') as f:
                data = json.load(f)
            return jsonify({'success': True, 'data': data}), 200
        else:
            return jsonify({'success': False, 'message': 'No data available. Please collect data first.'}), 404
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/get-coin-history', methods=['GET'])
def get_coin_history():
    """Get historical data for a specific coin"""
    coin_id = request.args.get('coin_id')
    if not coin_id:
        return jsonify({'success': False, 'message': 'coin_id is required'}), 400
    
    try:
        # Try to get from stored data
        if os.path.exists(f'{DATA_DIR}/latest_data.json'):
            with open(f'{DATA_DIR}/latest_data.json', 'r') as f:
                all_data = json.load(f)
            
            for coin_data in all_data:
                if coin_data['coin_id'] == coin_id:
                    return jsonify({'success': True, 'data': coin_data}), 200
        
        # If not found, fetch from API
        hist_url = f'https://api.coingecko.com/api/v3/coins/{coin_id}/ohlc?vs_currency=usd&days=30'
        response = requests.get(hist_url, timeout=10)
        if response.status_code == 200:
            return jsonify({'success': True, 'data': {'historical': response.json()}}), 200
        else:
            return jsonify({'success': False, 'message': 'Could not fetch historical data'}), 404
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

def prepare_training_data():
    """Load and prepare data for training"""
    data_files = [f for f in os.listdir(DATA_DIR) if f.startswith('crypto_data_') and f.endswith('.json')]
    if not data_files:
        return None
    
    all_data = []
    for file in data_files:
        try:
            with open(f'{DATA_DIR}/{file}', 'r') as f:
                data = json.load(f)
                all_data.extend(data)
        except:
            continue
    
    if not all_data:
        return None
    
    # Prepare features
    X = []
    y = []
    
    for coin_data in all_data:
        if coin_data.get('historical'):
            hist = coin_data['historical']
            for i in range(len(hist) - 1):
                if len(hist[i]) >= 5:
                    # [timestamp, open, high, low, close]
                    features = [
                        hist[i][1],  # open
                        hist[i][2],  # high
                        hist[i][3],  # low
                        hist[i][4],  # close
                        coin_data.get('market_cap', 0) / 1e9,  # normalized market cap
                    ]
                    X.append(features)
                    y.append(hist[i+1][4])  # next close price
    
    if len(X) == 0:
        return None
    
    return np.array(X), np.array(y)

def train_model():
    """Train the prediction model"""
    data = prepare_training_data()
    if data is None:
        return False
    
    X, y = data
    
    # Split data
    split_idx = int(len(X) * 0.8)
    X_train, X_test = X[:split_idx], X[split_idx:]
    y_train, y_test = y[:split_idx], y[split_idx:]
    
    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Train model
    model = RandomForestRegressor(n_estimators=100, random_state=42, max_depth=10)
    model.fit(X_train_scaled, y_train)
    
    # Calculate accuracy
    train_score = model.score(X_train_scaled, y_train)
    test_score = model.score(X_test_scaled, y_test)
    
    # Save model and scaler
    model_path = os.path.join(MODEL_DIR, 'model.pkl')
    scaler_path = os.path.join(MODEL_DIR, 'scaler.pkl')
    joblib.dump(model, model_path)
    joblib.dump(scaler, scaler_path)
    
    return True, train_score, test_score

@app.route('/api/train-model', methods=['POST'])
def train_model_endpoint():
    """Train the prediction model"""
    try:
        result = train_model()
        if result is False:
            return jsonify({'success': False, 'message': 'No training data available'}), 400
        
        success, train_score, test_score = result
        return jsonify({
            'success': True,
            'message': 'Model trained successfully',
            'train_accuracy': round(train_score * 100, 2),
            'test_accuracy': round(test_score * 100, 2)
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/predict', methods=['POST'])
def predict():
    """Make predictions for a coin"""
    data = request.json
    coin_id = data.get('coin_id')
    start_date = data.get('start_date')
    end_date = data.get('end_date')
    country_origin = data.get('country_origin', 'US')
    
    if not all([coin_id, start_date, end_date]):
        return jsonify({'success': False, 'message': 'coin_id, start_date, and end_date are required'}), 400
    
    try:
        # Load model
        model_path = os.path.join(MODEL_DIR, 'model.pkl')
        scaler_path = os.path.join(MODEL_DIR, 'scaler.pkl')
        if not os.path.exists(model_path) or not os.path.exists(scaler_path):
            return jsonify({'success': False, 'message': 'Model not trained. Please train the model first.'}), 400
        
        model = joblib.load(model_path)
        scaler = joblib.load(scaler_path)
        
        # Get latest data for the coin
        if not os.path.exists(f'{DATA_DIR}/latest_data.json'):
            return jsonify({'success': False, 'message': 'No data available. Please collect data first.'}), 400
        
        with open(f'{DATA_DIR}/latest_data.json', 'r') as f:
            all_data = json.load(f)
        
        coin_data = None
        for c in all_data:
            if c['coin_id'] == coin_id:
                coin_data = c
                break
        
        if not coin_data or not coin_data.get('historical'):
            return jsonify({'success': False, 'message': 'Coin data not found'}), 404
        
        # Get last known price data
        hist = coin_data['historical']
        if len(hist) == 0:
            return jsonify({'success': False, 'message': 'No historical data available'}), 400
        
        last_data = hist[-1]
        current_price = last_data[4]  # close price
        
        # Generate predictions
        start = datetime.fromisoformat(start_date.replace('Z', '+00:00'))
        end = datetime.fromisoformat(end_date.replace('Z', '+00:00'))
        
        predictions = []
        current_date = start
        last_features = [
            last_data[1],  # open
            last_data[2],  # high
            last_data[3],  # low
            last_data[4],  # close
            coin_data.get('market_cap', 0) / 1e9,  # normalized market cap
        ]
        
        while current_date <= end:
            # Predict next price
            features_scaled = scaler.transform([last_features])
            predicted_price = model.predict(features_scaled)[0]
            
            # Convert to country currency (simplified - using exchange rates)
            exchange_rates = {
                'US': 1.0, 'UK': 0.79, 'EU': 0.92, 'IN': 83.0, 'JP': 150.0,
                'CN': 7.2, 'CA': 1.35, 'AU': 1.52, 'BR': 4.95, 'MX': 17.0
            }
            rate = exchange_rates.get(country_origin.upper(), 1.0)
            country_price = predicted_price * rate
            
            predictions.append({
                'date': current_date.strftime('%Y-%m-%d'),
                'predicted_price_usd': round(predicted_price, 2),
                'predicted_price_country': round(country_price, 2),
                'country_origin': country_origin
            })
            
            # Update features for next prediction
            last_features = [
                last_features[3],  # previous close becomes new open
                max(last_features[2], predicted_price),  # high
                min(last_features[3], predicted_price),  # low
                predicted_price,  # close
                last_features[4] * (1 + np.random.normal(0, 0.01)),  # market cap with small variation
            ]
            
            current_date += timedelta(days=1)
        
        # Save predictions
        prediction_data = {
            'coin_id': coin_id,
            'coin_name': coin_data.get('name', coin_id),
            'start_date': start_date,
            'end_date': end_date,
            'country_origin': country_origin,
            'predictions': predictions,
            'created_at': datetime.now().isoformat()
        }
        
        filename = f'{PREDICTIONS_DIR}/prediction_{coin_id}_{datetime.now().strftime("%Y%m%d_%H%M%S")}.json'
        with open(filename, 'w') as f:
            json.dump(prediction_data, f, indent=2)
        
        return jsonify({'success': True, 'data': prediction_data}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/get-predictions', methods=['GET'])
def get_predictions():
    """Get all saved predictions"""
    try:
        predictions = []
        if os.path.exists(PREDICTIONS_DIR):
            for file in os.listdir(PREDICTIONS_DIR):
                if file.endswith('.json'):
                    with open(f'{PREDICTIONS_DIR}/{file}', 'r') as f:
                        predictions.append(json.load(f))
        
        return jsonify({'success': True, 'data': predictions}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_DEBUG', 'False').lower() == 'true'
    app.run(debug=debug, host='0.0.0.0', port=port)

