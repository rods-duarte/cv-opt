import api from "../client";
import apiConfig from "../config";

interface SignInData {
    email: string;
    password: string;
}

function getAccessToken(params: SignInData) {
    return api.post(`${apiConfig.endpoints.auth}/token`, params);
}

function googleOAuth(redirectTo?: string | null) {
    const baseUrl = `${apiConfig.baseURL}${apiConfig.endpoints.auth}/google`;
    if (redirectTo) {
        return `${baseUrl}?redirect=${encodeURIComponent(redirectTo)}`;
    }
    return baseUrl;
}

function getMe() {
    return api.get(`${apiConfig.endpoints.auth}/me`);
}

function logout() {
    return api.post(`${apiConfig.endpoints.auth}/logout`);
}

const authService = {
    getAccessToken,
    googleOAuth,
    getMe,
    logout
}

export default authService;