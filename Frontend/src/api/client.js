import axios from "axios";

const configuredBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const client = axios.create({
    baseURL: configuredBaseUrl.replace(/\/$/, '').replace(/\/api$/, ''),
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
});

client.interceptors.response.use(
    (response) => response,
    (error) => {
        const message =
            error.response?.data?.message ||
            error.response?.data?.error ||
            error.message ||
            'Something went wrong while talking to the server.';

        const normalizedError = new Error(message);
        normalizedError.status = error.response?.status;
        normalizedError.code = error.code;
        return Promise.reject(normalizedError);
    }
);

export default client;
