// API Handler
class API {
    constructor() {
        this.baseURL = CONFIG.SCRIPT_URL;
        this.timeout = CONFIG.APP.TIMEOUT;
    }

    /**
     * Make API request
     */
    async request(action, method = 'GET', data = null, options = {}) {
        try {
            showLoader();
            
            const endpoint = this.baseURL + CONFIG.API[action];
            const fetchOptions = {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                timeout: this.timeout,
            };

            // Add auth token if available
            const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
            if (token) {
                fetchOptions.headers['Authorization'] = `Bearer ${token}`;
            }

            // Add request body for POST
            if (method === 'POST' && data) {
                fetchOptions.body = JSON.stringify(data);
            }

            // Merge options
            Object.assign(fetchOptions, options);

            // Make request
            const response = await Promise.race([
                fetch(endpoint, fetchOptions),
                new Promise((_, reject) => 
                    setTimeout(() => reject(new Error('Request timeout')), this.timeout)
                )
            ]);

            // Handle response
            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.message || 'API Error');
            }

            hideLoader();
            return result.data;
        } catch (error) {
            hideLoader();
            console.error('API Error:', error);
            showNotification(error.message, 'error');
            throw error;
        }
    }

    // Auth Methods
    async login(email, pin) {
        return this.request('LOGIN', 'POST', { email, pin });
    }

    // Unit Methods
    async getUnits(filters = {}) {
        return this.request('GET_UNITS', 'GET', null, {
            params: new URLSearchParams(filters)
        });
    }

    async getUnit(id) {
        return this.request('GET_UNIT', 'GET', null, {
            params: new URLSearchParams({ id })
        });
    }

    async addUnit(unit) {
        return this.request('ADD_UNIT', 'POST', unit);
    }

    async updateUnit(id, unit) {
        return this.request('UPDATE_UNIT', 'POST', { id, ...unit });
    }

    async deleteUnit(id) {
        return this.request('DELETE_UNIT', 'POST', { id });
    }

    // Maintenance Methods
    async getMaintenance(filters = {}) {
        return this.request('GET_MAINTENANCE', 'GET', null, {
            params: new URLSearchParams(filters)
        });
    }

    async addMaintenance(maintenance) {
        return this.request('ADD_MAINTENANCE', 'POST', maintenance);
    }

    // Stats Methods
    async getStats() {
        return this.request('GET_STATS', 'GET');
    }

    async getAlerts() {
        return this.request('GET_ALERTS', 'GET');
    }

    // Import/Export Methods
    async importData(file) {
        const formData = new FormData();
        formData.append('file', file);
        
        return this.request('IMPORT_DATA', 'POST', formData, {
            headers: {} // Let browser set headers
        });
    }

    async exportData(format = 'xlsx') {
        return this.request('EXPORT_DATA', 'GET', null, {
            params: new URLSearchParams({ format })
        });
    }

    // User Methods (Admin)
    async getUsers() {
        return this.request('GET_USERS', 'GET');
    }

    async addUser(user) {
        return this.request('ADD_USER', 'POST', user);
    }

    async updateUser(id, user) {
        return this.request('UPDATE_USER', 'POST', { id, ...user });
    }

    async deleteUser(id) {
        return this.request('DELETE_USER', 'POST', { id });
    }
}

// Global API instance
const api = new API();
