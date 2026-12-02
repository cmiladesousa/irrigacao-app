import axios from 'axios';
import { obterToken } from '../storage/token.storage';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

if (!API_URL) {
    throw new Error('EXPO_PUBLIC_API_URL não configurada.');
}

const api = axios.create({
    baseURL: API_URL,
    timeout: 10000,

    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
});

api.interceptors.request.use(
    async (config) => {

        const rotaPublica =
            config.url === '/auth/login' ||
            config.url === '/usuarios';

        if (
            rotaPublica &&
            config.method?.toLowerCase() === 'post'
        ) {
            config.headers.delete('Authorization');
            return config;
        }

        const token = await obterToken();

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },

    (error) => Promise.reject(error)
);

export default api;