import { ReoptimizeJobApplicationPayload, UpdateJobApplicationPayload } from "@/types/models";
import api from "../client";
import apiConfig from "../config";

function getJobApplications() {
    return api.get(`${apiConfig.endpoints.jobApplications}/`, {
        headers: {
            "Content-Type": "application/json",
        },
    });
}

function getJobApplication(id: string) {
    return api.get(`${apiConfig.endpoints.jobApplications}/${id}`, {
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

function updateJobApplication(id: string, job_data: UpdateJobApplicationPayload) {
    return api.patch(`${apiConfig.endpoints.jobApplications}/${id}`, job_data, {
        headers: {
            "Content-Type": "application/json",
        },
    });
}

function reoptimizeJobApplication(id: string, payload?: ReoptimizeJobApplicationPayload) {
    return api.post(`${apiConfig.endpoints.jobApplications}/${id}/reoptimize`, payload || {}, {
        headers: {
            "Content-Type": "application/json",
        },
    });
}

function deleteJobApplication(id: string) {
    return api.delete(`${apiConfig.endpoints.jobApplications}/${id}`);
}

const jobApplicationService = {
    getJobApplication,
    getJobApplications,
    createJobApplication,
    updateJobApplication,
    reoptimizeJobApplication,
    deleteJobApplication,
}

export default jobApplicationService;