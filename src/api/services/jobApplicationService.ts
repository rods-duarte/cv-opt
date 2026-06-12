import api from "../client";
import apiConfig from "../config";

function createJobApplication(job_description: string) {
    

    return api.post(`${apiConfig.endpoints.jobApplications}/`, { job_description }, {
        headers: {
            "Content-Type": "application/json",
        },
    });
}

const jobApplicationService = {
    createJobApplication
}

export default jobApplicationService;