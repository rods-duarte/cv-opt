import axios from 'axios';
import apiConfig from './config';

const apiClient = axios.create({
    baseURL: apiConfig.baseURL,
    headers: apiConfig.headers,
    timeout: apiConfig.timeout,
});

apiClient.interceptors.request.use(
    (config) => {
        const token = document.cookie.split('; ').find(row => row.startsWith('access_token='));
        if (token) {
            config.headers['Authorization'] = `Bearer ${token.split('=')[1]}`;
        }
        return config;
    }, (error) => {
        Promise.reject(error);
    })

// apiClient.interceptors.response.use(
//     (response) => response,
//     (error) => {
//         const loginEndpoint = apiConfig.endpoints.auth + '/token';
//         if (error.response?.status === 401 && error.config?.url !== loginEndpoint) {
//             console.error('Unauthorized! Redirecting to login.');
//             window.location.href = '/signin';
//         }

//         return Promise.reject(error);
//     })


export default apiClient;