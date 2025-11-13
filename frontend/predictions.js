// API URL is loaded from config.js

// Check if user is logged in
window.addEventListener('DOMContentLoaded', () => {
    const loggedIn = sessionStorage.getItem('loggedIn');
    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    
    if (!loggedIn || !user.username) {
        window.location.href = 'index.html';
        return;
    }
    
    // Set default dates
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    
    document.getElementById('start-date').value = today.toISOString().split('T')[0];
    document.getElementById('end-date').value = nextWeek.toISOString().split('T')[0];
    
    // Set country origin from user data
    if (user.country_origin) {
        document.getElementById('country-origin').value = user.country_origin;
    }
    
    // Load coins dropdown
    loadCoins();
});

// Logout function
function logout() {
    fetch(`${API_BASE_URL}/logout`, {
        method: 'POST',
        credentials: 'include'
    }).then(() => {
        sessionStorage.clear();
        window.location.href = 'index.html';
    });
}

// Load coins for dropdown
async function loadCoins() {
    try {
        const response = await fetch(`${API_BASE_URL}/get-crypto-data`);
        const result = await response.json();
        
        if (result.success && result.data) {
            const dropdown = document.getElementById('prediction-coin');
            if (!dropdown) return;
            
            dropdown.innerHTML = '<option value="">Choose a coin...</option>';
            
            result.data.forEach(coin => {
                const option = document.createElement('option');
                option.value = coin.coin_id;
                option.textContent = `${coin.name} (${coin.coin_id.toUpperCase()})`;
                dropdown.appendChild(option);
            });
        } else {
            // Collect data if not available
            await collectCryptoData();
            loadCoins();
        }
    } catch (error) {
        console.error('Error loading coins:', error);
    }
}

async function collectCryptoData() {
    try {
        await fetch(`${API_BASE_URL}/collect-crypto-data`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
    } catch (error) {
        console.error('Error collecting crypto data:', error);
    }
}

// Prediction form handler
document.getElementById('predictionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        coin_id: document.getElementById('prediction-coin').value,
        start_date: document.getElementById('start-date').value + 'T00:00:00Z',
        end_date: document.getElementById('end-date').value + 'T23:59:59Z',
        country_origin: document.getElementById('country-origin').value
    };
    
    // Validate dates
    const startDate = new Date(formData.start_date);
    const endDate = new Date(formData.end_date);
    
    if (endDate <= startDate) {
        alert('End date must be after start date');
        return;
    }
    
    // Show loading indicator
    document.getElementById('loadingIndicator').style.display = 'block';
    document.getElementById('predictionsResults').style.display = 'none';
    
    try {
        // First, collect latest data
        await collectCryptoData();
        
        // Train model
        const trainResponse = await fetch(`${API_BASE_URL}/train-model`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const trainResult = await trainResponse.json();
        
        if (!trainResult.success) {
            throw new Error('Model training failed: ' + trainResult.message);
        }
        
        // Make predictions
        const predictResponse = await fetch(`${API_BASE_URL}/predict`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const predictResult = await predictResponse.json();
        
        // Hide loading indicator
        document.getElementById('loadingIndicator').style.display = 'none';
        
        if (predictResult.success) {
            displayPredictions(predictResult.data);
        } else {
            alert('Prediction failed: ' + predictResult.message);
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('loadingIndicator').style.display = 'none';
        alert('An error occurred: ' + error.message);
    }
});

// Display predictions
function displayPredictions(data) {
    const resultsDiv = document.getElementById('predictionsResults');
    resultsDiv.style.display = 'block';
    resultsDiv.scrollIntoView({ behavior: 'smooth' });
    
    // Update summary
    document.getElementById('summaryCoin').textContent = data.coin_name;
    document.getElementById('summaryPeriod').textContent = 
        `${new Date(data.start_date).toLocaleDateString()} - ${new Date(data.end_date).toLocaleDateString()}`;
    document.getElementById('summaryCount').textContent = data.predictions.length;
    
    // Populate table
    const tableBody = document.getElementById('predictionsTableBody');
    tableBody.innerHTML = '';
    
    data.predictions.forEach(pred => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${pred.date}</td>
            <td>$${formatNumber(pred.predicted_price_usd)}</td>
            <td>${getCurrencySymbol(pred.country_origin)}${formatNumber(pred.predicted_price_country)}</td>
            <td>${pred.country_origin}</td>
        `;
        tableBody.appendChild(row);
    });
    
    // Draw chart
    drawPredictionsChart(data.predictions, data.country_origin);
    
    // Store current prediction data for export
    window.currentPredictionData = data;
}

// Draw predictions chart
function drawPredictionsChart(predictions, countryOrigin) {
    const ctx = document.getElementById('predictionsChart');
    if (!ctx) return;
    
    const dates = predictions.map(p => p.date);
    const usdPrices = predictions.map(p => p.predicted_price_usd);
    const countryPrices = predictions.map(p => p.predicted_price_country);
    
    if (window.predictionsChart) {
        window.predictionsChart.destroy();
    }
    
    window.predictionsChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [
                {
                    label: 'Predicted Price (USD)',
                    data: usdPrices,
                    borderColor: '#00d4ff',
                    backgroundColor: 'rgba(0, 212, 255, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: `Predicted Price (${countryOrigin})`,
                    data: countryPrices,
                    borderColor: '#7b2ff7',
                    backgroundColor: 'rgba(123, 47, 247, 0.1)',
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: {
                        color: '#ffffff'
                    }
                },
                title: {
                    display: true,
                    text: 'Price Predictions Over Time',
                    color: '#ffffff',
                    font: {
                        size: 16,
                        family: 'Orbitron'
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: '#a0aec0'
                    },
                    grid: {
                        color: 'rgba(0, 212, 255, 0.1)'
                    }
                },
                y: {
                    ticks: {
                        color: '#a0aec0',
                        callback: function(value) {
                            return '$' + formatNumber(value);
                        }
                    },
                    grid: {
                        color: 'rgba(0, 212, 255, 0.1)'
                    }
                }
            }
        }
    });
}

// Export predictions to document
function exportPredictions() {
    if (!window.currentPredictionData) {
        alert('No prediction data to export');
        return;
    }
    
    const data = window.currentPredictionData;
    let content = `CRYPTOCURRENCY PREDICTION REPORT\n`;
    content += `================================\n\n`;
    content += `Coin: ${data.coin_name} (${data.coin_id})\n`;
    content += `Period: ${new Date(data.start_date).toLocaleDateString()} to ${new Date(data.end_date).toLocaleDateString()}\n`;
    content += `Country Origin: ${data.country_origin}\n`;
    content += `Generated: ${new Date(data.created_at).toLocaleString()}\n\n`;
    content += `PREDICTIONS:\n`;
    content += `------------\n\n`;
    content += `Date\t\tUSD Price\t\t${data.country_origin} Price\n`;
    content += `----\t\t---------\t\t------------\n`;
    
    data.predictions.forEach(pred => {
        content += `${pred.date}\t$${formatNumber(pred.predicted_price_usd)}\t\t${getCurrencySymbol(pred.country_origin)}${formatNumber(pred.predicted_price_country)}\n`;
    });
    
    // Create and download file
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prediction_${data.coin_id}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function getCurrencySymbol(country) {
    const symbols = {
        'US': '$',
        'UK': '£',
        'EU': '€',
        'IN': '₹',
        'JP': '¥',
        'CN': '¥',
        'CA': 'C$',
        'AU': 'A$',
        'BR': 'R$',
        'MX': '$'
    };
    return symbols[country] || '$';
}

function formatNumber(num) {
    if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return num.toFixed(2);
}

