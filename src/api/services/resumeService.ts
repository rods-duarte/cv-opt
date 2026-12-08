import api from "../client";
import apiConfig from "../config";

function downloadResumeDocx(resumeId: number) {
  return api.get(`${apiConfig.endpoints.resumes}/${resumeId}/download`, {
    params: { format: "docx" },
    responseType: "blob",
  });
}

function getResumePrintHtml(resumeId: number) {
  return api.get<string>(`${apiConfig.endpoints.resumes}/${resumeId}/download`, {
    params: { format: "html" },
    responseType: "text",
  });
}

const resumeService = {
  downloadResumeDocx,
  getResumePrintHtml,
};

export default resumeService;
