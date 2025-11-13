#!/bin/bash

echo "🚀 CryptoPredict Deployment Script"
echo "===================================="

# Check if we're in the right directory
if [ ! -f "requirements.txt" ]; then
    echo "❌ Error: requirements.txt not found. Please run this script from the project root."
    exit 1
fi

echo ""
echo "📦 Step 1: Installing dependencies..."
pip install -r requirements.txt

echo ""
echo "✅ Dependencies installed!"
echo ""
echo "🌐 Step 2: Starting backend server..."
echo "   Backend will run on http://localhost:5000"
echo "   Frontend should be served separately (see README.md)"
echo ""

cd backend
python app.py

