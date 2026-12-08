import { UserData } from "@/types/models";
import api from "../client";
import apiConfig from "../config";

function getUserProfile() {
    return api.get(`${apiConfig.endpoints.profile}/me`);
}

function updateUserProfile(profileData: UserData) {
    return api.put(`${apiConfig.endpoints.profile}/me`, profileData);
}

const profileService = {
    getUserProfile,
    updateUserProfile
}

export default profileService;