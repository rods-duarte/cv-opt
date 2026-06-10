import api from "../client";
import apiConfig from "../config";

interface UpdateProfileData {

}

function getUserProfile() {
    return api.get(`${apiConfig.endpoints.profile}/me`);
}

function updateUserProfile(profileData: any) {
    return api.put(`${apiConfig.endpoints.profile}/me`, profileData);
}

const profileService = {
    getUserProfile,
    updateUserProfile
}

export default profileService;