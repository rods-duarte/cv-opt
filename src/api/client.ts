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

const PUBLIC_PATHS = ['/', '/signin', '/signup', '/session-expired'];

const redirectToSignInIfNeeded = () => {
    if (typeof window === 'undefined') return;
    if (PUBLIC_PATHS.includes(window.location.pathname)) return;

    const hadActiveSession = localStorage.getItem('@app:session') === 'active';
    if (hadActiveSession) {
        localStorage.removeItem('@app:session');
        window.location.href = `/session-expired?redirect=${encodeURIComponent(window.location.pathname)}`;
    } else {
        window.location.href = '/signin';
    }
};

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (!originalRequest) {
            return Promise.reject(error);
        }

        const loginEndpoint = apiConfig.endpoints.auth + '/token';
        const refreshEndpoint = apiConfig.endpoints.auth + '/refresh';
        const meEndpoint = apiConfig.endpoints.auth + '/me';

        if (originalRequest.url === refreshEndpoint) {
            return Promise.reject(error);
        }

        if (error.response?.status === 401 && originalRequest.url !== loginEndpoint && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise<string | null>((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then(() => {
                    return apiClient(originalRequest);
                }).catch(err => {
                    return Promise.reject(err);
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                await apiClient.post(refreshEndpoint);

                processQueue(null);

                return apiClient(originalRequest);
            } catch (err) {
                processQueue(err as AxiosError, null);
                if (originalRequest.url !== meEndpoint) {
                    redirectToSignInIfNeeded();
                }
                return Promise.reject(err);
            } finally {
                isRefreshing = false;
            }
        }
        return Promise.reject(error);
    }
);

export default apiClient;