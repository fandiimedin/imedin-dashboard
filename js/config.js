// Configuration
const CONFIG = {
    // Google Apps Script URL
    SCRIPT_URL: 'https://script.google.com/macros/d/YOUR_DEPLOYMENT_ID/usercontent',
    
    // Google Sheets ID
    SHEETS_ID: 'YOUR_SHEETS_ID',
    
    // API Endpoints (mapped from Google Apps Script)
    API: {
        LOGIN: '/doPost?action=login',
        GET_UNITS: '/doGet?action=getUnits',
        GET_UNIT: '/doGet?action=getUnit',
        ADD_UNIT: '/doPost?action=addUnit',
        UPDATE_UNIT: '/doPost?action=updateUnit',
        DELETE_UNIT: '/doPost?action=deleteUnit',
        GET_MAINTENANCE: '/doGet?action=getMaintenance',
        ADD_MAINTENANCE: '/doPost?action=addMaintenance',
        EXPORT_DATA: '/doGet?action=exportData',
        IMPORT_DATA: '/doPost?action=importData',
        GET_STATS: '/doGet?action=getStats',
        GET_ALERTS: '/doGet?action=getAlerts',
        GET_USERS: '/doGet?action=getUsers',
        ADD_USER: '/doPost?action=addUser',
        UPDATE_USER: '/doPost?action=updateUser',
        DELETE_USER: '/doPost?action=deleteUser',
    },
    
    // Application Settings
    APP: {
        NAME: 'IMEDIN Dashboard',
        VERSION: '1.0.0',
        TIMEOUT: 30000, // 30 seconds
        ITEMS_PER_PAGE: 10,
        MAP_CENTER: [-6.2088, 106.8456], // Jakarta
        MAP_ZOOM: 5,
    },
    
    // User Roles
    ROLES: {
        ADMIN: 'admin',
        TECHNICIAN: 'teknisi',
        VIEWER: 'viewer',
    },
    
    // Unit Status
    UNIT_STATUS: {
        ACTIVE: 'aktif',
        MAINTENANCE: 'maintenance',
        WARRANTY_EXPIRED: 'warranty_expired',
        INACTIVE: 'inactive',
    },
    
    // Service Types
    SERVICE_TYPES: {
        MAINTENANCE: 'maintenance',
        REPAIR: 'repair',
        REPLACEMENT: 'replacement',
        INSPECTION: 'inspection',
    },
    
    // Indonesian Provinces
    PROVINCES: [
        'Aceh', 'Sumatera Utara', 'Sumatera Barat', 'Riau', 'Jambi', 'Sumatera Selatan',
        'Bengkulu', 'Lampung', 'Bangka Belitung', 'Riau Kepulauan',
        'Jakarta', 'Banten', 'Jawa Barat', 'Jawa Tengah', 'DIY',
        'Jawa Timur', 'Madura', 'Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur',
        'Kalimantan Barat', 'Kalimantan Tengah', 'Kalimantan Selatan', 'Kalimantan Timur',
        'Kalimantan Utara', 'Sulawesi Utara', 'Sulawesi Tengah', 'Sulawesi Selatan',
        'Sulawesi Tenggara', 'Gorontalo', 'Sulawesi Barat',
        'Maluku', 'Maluku Utara', 'Papua', 'Papua Barat', 'Papua Pegunungan',
        'Papua Selatan', 'Papua Tengah'
    ],
    
    // Product Categories
    CATEGORIES: [
        'Mesin Cuci',
        'Kulkas',
        'AC',
        'Pemanas Air',
        'Kompor Gas',
        'Microwave',
        'Kipas Angin',
        'Mesin Jahit',
        'Lainnya'
    ],
};

// Local Storage Keys
const STORAGE_KEYS = {
    USER: 'imedin_user',
    TOKEN: 'imedin_token',
    THEME: 'imedin_theme',
    LANGUAGE: 'imedin_language',
    CACHE_UNITS: 'imedin_units',
    CACHE_TIMESTAMP: 'imedin_cache_time',
};
