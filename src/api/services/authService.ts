import api from "../client";
import apiConfig from "../config";

interface SignInData {
    email: string;
    password: string;
}

function getAccessToken(params: SignInData) {
    return api.post(`${apiConfig.endpoints.auth}/token`, params);
}

function googleOAuth() {
    return `${apiConfig.baseURL}${apiConfig.endpoints.auth}/signin/google`;
}

const authService = {
    getAccessToken,
    googleOAuth,
}

export default authService;