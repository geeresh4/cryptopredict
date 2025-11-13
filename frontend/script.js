// API URL is loaded from config.js

// Show/Hide Modals
function showRegister() {
    document.getElementById('registerModal').classList.add('show');
}

function showLogin() {
    document.getElementById('loginModal').classList.add('show');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

// Close modal on outside click
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.classList.remove('show');
        }
    });
}

// Register Form Handler
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        email: document.getElementById('reg-email').value,
        username: document.getElementById('reg-username').value,
        password: document.getElementById('reg-password').value,
        country_origin: document.getElementById('reg-country').value
    };
    
    // Check if "Create" checkbox is checked
    if (!document.getElementById('reg-create').checked) {
        alert('Please check the "Create" checkbox to proceed');
        return;
    }
    
    // Clear form if "Clear" checkbox is checked
    if (document.getElementById('reg-clear').checked) {
        document.getElementById('registerForm').reset();
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Registration successful! Please login.');
            closeModal('registerModal');
            document.getElementById('registerForm').reset();
        } else {
            alert(data.message || 'Registration failed');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred. Please try again.');
    }
});

// Login Form Handler
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        username: document.getElementById('login-username').value,
        password: document.getElementById('login-password').value
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Store user data in sessionStorage
            sessionStorage.setItem('user', JSON.stringify(data.user));
            sessionStorage.setItem('loggedIn', 'true');
            
            // Redirect to dashboard
            window.location.href = 'dashboard.html';
        } else {
            alert(data.message || 'Incorrect username or password');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('An error occurred. Please try again.');
    }
});

// Load Crypto Data on Home Page
async function loadCryptoData() {
    try {
        const response = await fetch(`${API_BASE_URL}/get-crypto-data`);
        const result = await response.json();
        
        if (result.success && result.data) {
            displayCryptoCards(result.data);
        } else {
            // Try to collect data if not available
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
            displayCryptoCards(result.data);
        }
    } catch (error) {
        console.error('Error collecting crypto data:', error);
    }
}

function displayCryptoCards(cryptoData) {
    const grid = document.getElementById('cryptoGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    cryptoData.slice(0, 10).forEach((coin, index) => {
        const card = document.createElement('div');
        card.className = 'crypto-card';
        card.innerHTML = `
            <div class="crypto-card-header">
                <div>
                    <div class="crypto-name">${coin.name}</div>
                    <div class="crypto-symbol">${coin.coin_id.toUpperCase()}</div>
                </div>
                <div style="font-size: 2rem;">${getCoinIcon(coin.coin_id)}</div>
            </div>
            <div class="crypto-price">$${formatNumber(coin.price)}</div>
            <div class="crypto-change ${coin.change_24h >= 0 ? 'positive' : 'negative'}">
                ${coin.change_24h >= 0 ? '+' : ''}${coin.change_24h.toFixed(2)}%
            </div>
            <div class="crypto-marketcap">
                Market Cap: $${formatNumber(coin.market_cap)}
            </div>
        `;
        grid.appendChild(card);
    });
}

function getCoinIcon(coinId) {
    const icons = {
        'bitcoin': '₿',
        'ethereum': 'Ξ',
        'binancecoin': 'BNB',
        'ripple': 'XRP',
        'cardano': 'ADA',
        'solana': 'SOL',
        'polkadot': 'DOT',
        'dogecoin': 'DOGE',
        'matic-network': 'MATIC',
        'litecoin': 'Ł',
        'chainlink': 'LINK',
        'avalanche-2': 'AVAX',
        'uniswap': 'UNI',
        'cosmos': 'ATOM',
        'stellar': 'XLM'
    };
    return icons[coinId] || '●';
}

function formatNumber(num) {
    if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return num.toFixed(2);
}

// Load data when page loads
if (document.getElementById('cryptoGrid')) {
    loadCryptoData();
}

