import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'crypto_prediction_secret_key_2024_change_in_production')
    ALLOWED_ORIGINS = os.environ.get('ALLOWED_ORIGINS', '*').split(',')
    PORT = int(os.environ.get('PORT', 5000))
    FLASK_DEBUG = os.environ.get('FLASK_DEBUG', 'False').lower() == 'true'

