import api from "../client";
import apiConfig from "../config";

function createJobApplication(params: { user_id: string; job_info: string; resume: File }) {
    const formData = new FormData();
    formData.append("user_id", params.user_id);
    formData.append("job_description", params.job_info);
    formData.append("cv_file", params.resume);

    return api.post(`${apiConfig.endpoints.jobApplications}/`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${localStorage.getItem('access_token') || ''}`
        }
    });
}

const jobApplicationService = {
    createJobApplication
}

export default jobApplicationService;