import { AxiosRequestConfig } from 'axios';

interface ApiConfig extends AxiosRequestConfig {
    endpoints: {[key: string]: string};
}
const apiConfig: ApiConfig = {
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
    timeout: 30000,
    endpoints: {
        users: '/users',
        auth: '/auth',
    },
    headers: {
        'Content-Type': 'application/json',
    }
}

export default apiConfig;