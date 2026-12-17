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
let isRedirecting = false;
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
};

const PUBLIC_PATHS = ['/', '/signin', '/signup', '/session-expired'];

const redirectToSignInIfNeeded = (): boolean => {
    if (typeof window === 'undefined') return false;
    if (PUBLIC_PATHS.includes(window.location.pathname)) return false;
    if (isRedirecting) return true;

    isRedirecting = true;
    const currentTarget = `${window.location.pathname}${window.location.search}`;
    const hadActiveSession = localStorage.getItem('@app:session') === 'active';

    window.dispatchEvent(new Event('auth:session-expired'));

    if (hadActiveSession) {
        localStorage.removeItem('@app:session');
        window.location.href = `/session-expired?redirect=${encodeURIComponent(currentTarget)}`;
    } else {
        window.location.href = `/signin?redirect=${encodeURIComponent(currentTarget)}`;
    }
    return true;
};

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (!originalRequest) {
            return Promise.reject(error);
        }

        const loginEndpoint = apiConfig.endpoints.auth + '/token';
        const registerEndpoint = apiConfig.endpoints.users + '/';
        const refreshEndpoint = apiConfig.endpoints.auth + '/refresh';
        const meEndpoint = apiConfig.endpoints.auth + '/me';

        if (originalRequest.url === refreshEndpoint) {
            return Promise.reject(error);
        }

        const isPublicAuthRequest =
            originalRequest.url === loginEndpoint || originalRequest.url === registerEndpoint;

        if (error.response?.status === 401 && !isPublicAuthRequest && !originalRequest._retry) {
            originalRequest._retry = true;

            if (isRefreshing) {
                return new Promise<string | null>((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then(() => {
                    return apiClient(originalRequest);
                }).catch(err => {
                    if (isRedirecting) {
                        return new Promise(() => {});
                    }
                    return Promise.reject(err);
                });
            }

            isRefreshing = true;

            try {
                await apiClient.post(refreshEndpoint);

                processQueue(null);

                return apiClient(originalRequest);
            } catch (err) {
                processQueue(err as AxiosError, null);
                const refreshStatus = axios.isAxiosError(err) ? err.response?.status : undefined;
                const isAuthFailure = refreshStatus === 401 || refreshStatus === 403;

                console.warn('[auth] Token refresh failed:', {
                    status: refreshStatus,
                    code: axios.isAxiosError(err) ? err.code : undefined,
                    detail: axios.isAxiosError(err) ? err.response?.data?.detail : undefined,
                });

                if (isAuthFailure && originalRequest.url !== meEndpoint && redirectToSignInIfNeeded()) {
                    // Prevent callers from flashing error modals while browser navigates away
                    return new Promise(() => {});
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
