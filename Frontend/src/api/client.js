import axios from "axios";

const configuredBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const client = axios.create({
    baseURL: configuredBaseUrl.replace(/\/$/, '').replace(/\/api$/, ''),
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
});

client.interceptors.request.use((config) => {
    try {
        const stored = JSON.parse(localStorage.getItem('xpensto-user') || '{}');
        if (stored.token) {
            config.headers.Authorization = `Bearer ${stored.token}`;
        }
    } catch {
        localStorage.removeItem('xpensto-user');
    }
    return config;
});

client.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 && !['/login', '/register'].includes(window.location.pathname)) {
            localStorage.removeItem('xpensto-user');
            localStorage.removeItem('xpensto-profile');
            window.location.assign('/login');
        }
        const status = error.response?.status;
        let message = error.response?.data?.message || error.response?.data?.error;

        if (!message && status) {
            message = `The server returned ${status} for ${error.config?.method?.toUpperCase() || 'REQUEST'} ${error.config?.url || ''}.`;
        }

        if (!message && error.code === 'ERR_NETWORK') {
            message = `Unable to reach the Xpensto API at ${configuredBaseUrl}. Check that the backend is running and that the browser can access it.`;
        }

        if (!message && error.code === 'ECONNABORTED') {
            message = 'The Xpensto API took too long to respond. Please try again.';
        }

        message ||= error.message || 'Something went wrong while talking to the server.';

        const normalizedError = new Error(message);
        normalizedError.status = status;
        normalizedError.code = error.code;
        normalizedError.endpoint = error.config?.url;
        return Promise.reject(normalizedError);
    }
);

export default client;
