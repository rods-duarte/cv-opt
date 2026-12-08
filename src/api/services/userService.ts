import api from "../client";
import apiConfig from "../config";

interface CreateUserData {
    email: string;
    password: string;
    confirm_password: string;
}

function createUser(params: CreateUserData) {
    return api.post(`${apiConfig.endpoints.users}/`, params);
}

function getUserById(userId: number) {
    return api.get(`${apiConfig.endpoints.users}/${userId}`);
}

const userService = {
    createUser,
    getUserById
}

export default userService;