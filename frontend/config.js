// API Configuration
// Automatically detects localhost vs production
// For custom backend URL, manually set: const API_BASE_URL = 'https://your-backend-url.com/api';
const API_BASE_URL = (function() {
    const hostname = window.location.hostname;
    const protocol = window.location.protocol;
    
    // Local development
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return 'http://localhost:5000/api';
    }
    
    // Production - assumes backend is on same domain or subdomain
    // If backend is on different domain, manually set the URL below
    const backendUrl = window.API_BACKEND_URL || `${protocol}//${hostname}/api`;
    return backendUrl;
})();

