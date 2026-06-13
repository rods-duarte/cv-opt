import api from "../client";
import apiConfig from "../config";

function getJobApplications() {
    return api.get(`${apiConfig.endpoints.jobApplications}/`, {
        headers: {
            "Content-Type": "application/json",
        },
    });
}

function createJobApplication(job_description: string) {
    
    return api.post(`${apiConfig.endpoints.jobApplications}/`, { job_description }, {
        headers: {
            "Content-Type": "application/json",
        },
    });
}

const jobApplicationService = {
    getJobApplications,
    createJobApplication
}

export default jobApplicationService;