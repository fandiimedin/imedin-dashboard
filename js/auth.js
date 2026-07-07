// Authentication Handler
class Auth {
    constructor() {
        this.user = this.loadUser();
    }

    /**
     * Load user from storage
     */
    loadUser() {
        const userJSON = localStorage.getItem(STORAGE_KEYS.USER);
        return userJSON ? JSON.parse(userJSON) : null;
    }

    /**
     * Save user to storage
     */
    saveUser(user) {
        this.user = user;
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
        if (user.token) {
            localStorage.setItem(STORAGE_KEYS.TOKEN, user.token);
        }
    }

    /**
     * Login user
     */
    async login(email, pin) {
        try {
            const response = await api.login(email, pin);
            this.saveUser(response);
            return response;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Logout user
     */
    logout() {
        this.user = null;
        localStorage.removeItem(STORAGE_KEYS.USER);
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        localStorage.removeItem(STORAGE_KEYS.CACHE_UNITS);
        window.location.href = window.location.pathname;
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        return this.user !== null;
    }

    /**
     * Check if user has role
     */
    hasRole(role) {
        return this.user && this.user.role === role;
    }

    /**
     * Check if user is admin
     */
    isAdmin() {
        return this.hasRole(CONFIG.ROLES.ADMIN);
    }

    /**
     * Check if user has permission
     */
    hasPermission(permission) {
        if (!this.user) return false;
        return this.user.permissions && this.user.permissions.includes(permission);
    }
}

// Global auth instance
const auth = new Auth();

/**
 * Handle login form submission
 */
document.getElementById('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const pin = document.getElementById('pin').value.trim();
    const rememberMe = document.getElementById('remember-me').checked;
    const errorDiv = document.getElementById('login-error');
    
    // Validation
    if (!email || !pin) {
        errorDiv.textContent = 'Email dan PIN harus diisi';
        return;
    }
    
    if (pin.length !== 4 || isNaN(pin)) {
        errorDiv.textContent = 'PIN harus 4 digit angka';
        return;
    }
    
    try {
        errorDiv.textContent = '';
        await auth.login(email, pin);
        
        if (rememberMe) {
            localStorage.setItem('remember_email', email);
        }
        
        // Show dashboard
        document.getElementById('login-modal').classList.remove('active');
        document.getElementById('dashboard-container').classList.remove('hidden');
        
        initializeDashboard();
        showNotification('Login berhasil!', 'success');
    } catch (error) {
        errorDiv.textContent = error.message || 'Login gagal';
    }
});

/**
 * Handle logout
 */
document.getElementById('logout-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    
    if (confirm('Apakah Anda yakin ingin logout?')) {
        auth.logout();
    }
});

/**
 * Restore remembered email
 */
window.addEventListener('load', () => {
    const rememberEmail = localStorage.getItem('remember_email');
    if (rememberEmail) {
        document.getElementById('email').value = rememberEmail;
    }
});
