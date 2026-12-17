import api from "../client";
import apiConfig from "../config";

export interface AIStatusResponse {
  is_owner: boolean;
  has_server_key: boolean;
}

export interface TestAIKeyResponse {
  valid: boolean;
  message: string;
}

function getStatus() {
  return api.get<AIStatusResponse>(`${apiConfig.endpoints.ai}/status`);
}

function testApiKey(apiKey: string) {
  return api.post<TestAIKeyResponse>(
    `${apiConfig.endpoints.ai}/test-key`,
    {},
    {
      headers: {
        "X-Gemini-Api-Key": apiKey.trim(),
      },
    }
  );
}

const aiService = {
  getStatus,
  testApiKey,
};

export default aiService;
