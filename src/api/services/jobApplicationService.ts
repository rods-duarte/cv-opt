import { ReoptimizeJobApplicationPayload, UpdateJobApplicationPayload } from "@/types/models";
import { getGeminiApiKey } from "@/utils/aiSettings";
import api from "../client";
import apiConfig from "../config";

function buildAIHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
    };
    const apiKey = getGeminiApiKey();
    if (apiKey) {
        headers["X-Gemini-Api-Key"] = apiKey;
    }
    return headers;
}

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
        headers: buildAIHeaders(),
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
        headers: buildAIHeaders(),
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