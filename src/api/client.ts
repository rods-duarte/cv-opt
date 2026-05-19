import axios, { AxiosError } from 'axios';
import apiConfig from './config';

interface QueueItem {
    resolve: (token: string | null) => void;
    reject: (error: AxiosError | Error) => void;
}

const apiClient = axios.create({
    baseURL: apiConfig.baseURL,
    headers: apiConfig.headers,
    timeout: apiConfig.timeout,
    withCredentials: true,
});

let isRefreshing = false;
let failedQueue: QueueItem[] = [];

const processQueue = (error: AxiosError | Error | null, token: string | null = null) => {
    failedQueue.forEach(promise => {
        if (error) {
            promise.reject(error);
        } else {
            promise.resolve(token);
        }
    });
    failedQueue = [];
}

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const loginEndpoint = apiConfig.endpoints.auth + '/token';
        const refreshEndpoint = apiConfig.endpoints.auth + '/refresh';

        if (error.response?.status ==- 401 && originalRequest.url !== loginEndpoint && !originalRequest._retry) {

            if (originalRequest.url === refreshEndpoint) {
                console.error('Refresh token expired! Redirecting to login.');
                window.location.href = '/signin';
                return Promise.reject(error);
            }

            if (isRefreshing) {
                return new Promise<string | null>((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then(() => {
                    return apiClient(originalRequest);
                }).catch(err => {
                    return Promise.reject(err);
                })
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                await apiClient.post(refreshEndpoint);

                processQueue(null);

                return apiClient(originalRequest);
            } catch (err) {
                processQueue(err as AxiosError, null);
                console.error('Failed to refresh token! Redirecting to login.');
                window.location.href = '/signin';
                return Promise.reject(err);
            } finally {
                isRefreshing = false;
            }
        }
        return Promise.reject(error);
    }
);

export default apiClient;