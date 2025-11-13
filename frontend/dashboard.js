// API URL is loaded from config.js

// Check if user is logged in
window.addEventListener('DOMContentLoaded', () => {
    const loggedIn = sessionStorage.getItem('loggedIn');
    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    
    if (!loggedIn || !user.username) {
        window.location.href = 'index.html';
        return;
    }
    
    // Display user info
    const userInfo = document.getElementById('userInfo');
    if (userInfo) {
        userInfo.textContent = `Welcome, ${user.username}`;
    }
    
    // Load crypto data
    loadCryptoData();
    loadAdditionalCoins();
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

// Load top 10 crypto currencies
async function loadCryptoData() {
    try {
        const response = await fetch(`${API_BASE_URL}/get-crypto-data`);
        const result = await response.json();
        
        if (result.success && result.data) {
            displayTopCrypto(result.data.slice(0, 10));
        } else {
            // Collect data if not available
            await collectCryptoData();
        }
    } catch (error) {
        console.error('Error loading crypto data:', error);
    }
}

async function collectCryptoData() {
    try {
        const response = await fetch(`${API_BASE_URL}/collect-crypto-data`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const result = await response.json();
        
        if (result.success) {
            displayTopCrypto(result.data.slice(0, 10));
        }
    } catch (error) {
        console.error('Error collecting crypto data:', error);
    }
}

function displayTopCrypto(cryptoData) {
    const tableBody = document.getElementById('topCryptoTable');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    cryptoData.forEach((coin, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>
                <strong>${coin.name}</strong><br>
                <small style="color: #a0aec0;">${coin.coin_id.toUpperCase()}</small>
            </td>
            <td>$${formatNumber(coin.price)}</td>
            <td class="${coin.change_24h >= 0 ? 'positive' : 'negative'}">
                ${coin.change_24h >= 0 ? '+' : ''}${coin.change_24h.toFixed(2)}%
            </td>
            <td>$${formatNumber(coin.market_cap)}</td>
            <td>
                <button onclick="showCoinHistory('${coin.coin_id}')" 
                        style="background: rgba(0, 212, 255, 0.2); 
                               color: #00d4ff; 
                               border: 1px solid #00d4ff; 
                               padding: 0.5rem 1rem; 
                               border-radius: 6px; 
                               cursor: pointer;">
                    View History
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Load additional coins dropdown
async function loadAdditionalCoins() {
    try {
        const response = await fetch(`${API_BASE_URL}/get-crypto-data`);
        const result = await response.json();
        
        if (result.success && result.data) {
            const dropdown = document.getElementById('additionalCoins');
            if (!dropdown) return;
            
            // Add coins beyond top 10
            result.data.slice(10).forEach(coin => {
                const option = document.createElement('option');
                option.value = coin.coin_id;
                option.textContent = `${coin.name} (${coin.coin_id.toUpperCase()})`;
                dropdown.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading additional coins:', error);
    }
}

// Show coin details
async function showCoinDetails(coinId) {
    if (!coinId) {
        document.getElementById('coinDetails').innerHTML = '';
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/get-coin-history?coin_id=${coinId}`);
        const result = await response.json();
        
        if (result.success) {
            const coinData = result.data;
            const detailsPanel = document.getElementById('coinDetails');
            
            // Get coin name from main data
            const mainResponse = await fetch(`${API_BASE_URL}/get-crypto-data`);
            const mainResult = await mainResponse.json();
            let coinName = coinId;
            let currentPrice = 0;
            
            if (mainResult.success && mainResult.data) {
                const coin = mainResult.data.find(c => c.coin_id === coinId);
                if (coin) {
                    coinName = coin.name;
                    currentPrice = coin.price;
                }
            }
            
            detailsPanel.innerHTML = `
                <h3 style="margin-bottom: 1rem; color: #00d4ff;">${coinName}</h3>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1rem;">
                    <div>
                        <div style="color: #a0aec0; font-size: 0.9rem;">Current Price</div>
                        <div style="font-size: 1.5rem; font-weight: 700; color: #00d4ff;">$${formatNumber(currentPrice)}</div>
                    </div>
                </div>
                <button onclick="showCoinHistory('${coinId}')" 
                        style="background: linear-gradient(135deg, #00d4ff, #7b2ff7); 
                               color: white; 
                               border: none; 
                               padding: 0.75rem 1.5rem; 
                               border-radius: 8px; 
                               cursor: pointer; 
                               font-weight: 600;">
                    View Full History
                </button>
            `;
        }
    } catch (error) {
        console.error('Error loading coin details:', error);
    }
}

// Show coin history
async function showCoinHistory(coinId) {
    try {
        const response = await fetch(`${API_BASE_URL}/get-coin-history?coin_id=${coinId}`);
        const result = await response.json();
        
        if (result.success && result.data.historical) {
            const history = result.data.historical;
            const historySection = document.getElementById('coinHistorySection');
            const tableBody = document.getElementById('historyTableBody');
            
            // Show history section
            historySection.style.display = 'block';
            historySection.scrollIntoView({ behavior: 'smooth' });
            
            // Populate table
            tableBody.innerHTML = '';
            history.slice(-30).forEach(item => {
                const date = new Date(item[0]);
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${date.toLocaleDateString()}</td>
                    <td>$${formatNumber(item[1])}</td>
                    <td>$${formatNumber(item[2])}</td>
                    <td>$${formatNumber(item[3])}</td>
                    <td>$${formatNumber(item[4])}</td>
                `;
                tableBody.appendChild(row);
            });
            
            // Draw chart
            drawHistoryChart(history.slice(-30));
        }
    } catch (error) {
        console.error('Error loading coin history:', error);
    }
}

// Draw history chart
function drawHistoryChart(history) {
    const ctx = document.getElementById('historyChart');
    if (!ctx) return;
    
    const dates = history.map(item => new Date(item[0]).toLocaleDateString());
    const closes = history.map(item => item[4]);
    const highs = history.map(item => item[2]);
    const lows = history.map(item => item[3]);
    
    if (window.historyChart) {
        window.historyChart.destroy();
    }
    
    window.historyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [
                {
                    label: 'Close Price',
                    data: closes,
                    borderColor: '#00d4ff',
                    backgroundColor: 'rgba(0, 212, 255, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'High',
                    data: highs,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'Low',
                    data: lows,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    tension: 0.4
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

// Navigate to predictions page
function showPredictions() {
    window.location.href = 'predictions.html';
}

function formatNumber(num) {
    if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return num.toFixed(2);
}

