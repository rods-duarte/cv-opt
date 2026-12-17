const STORAGE_KEY = "@phi:gemini_api_key";

export interface GeminiApiKeyMeta {
  key: string;
  remember: boolean;
}

export function getGeminiApiKey(): string | null {
  if (typeof window === "undefined") return null;
  const sessionKey = window.sessionStorage.getItem(STORAGE_KEY)?.trim();
  if (sessionKey) return sessionKey;
  const localKey = window.localStorage.getItem(STORAGE_KEY)?.trim();
  return localKey || null;
}

export function getGeminiApiKeyMeta(): GeminiApiKeyMeta {
  if (typeof window === "undefined") {
    return { key: "", remember: true };
  }
  const localKey = window.localStorage.getItem(STORAGE_KEY)?.trim();
  if (localKey) {
    return { key: localKey, remember: true };
  }
  const sessionKey = window.sessionStorage.getItem(STORAGE_KEY)?.trim();
  if (sessionKey) {
    return { key: sessionKey, remember: false };
  }
  return { key: "", remember: true };
}

export function saveGeminiApiKey(key: string, remember: boolean): void {
  if (typeof window === "undefined") return;
  const trimmed = key.trim();
  if (!trimmed) {
    clearGeminiApiKey();
    return;
  }

  if (remember) {
    window.localStorage.setItem(STORAGE_KEY, trimmed);
    window.sessionStorage.removeItem(STORAGE_KEY);
  } else {
    window.sessionStorage.setItem(STORAGE_KEY, trimmed);
    window.localStorage.removeItem(STORAGE_KEY);
  }
}

export function clearGeminiApiKey(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  window.sessionStorage.removeItem(STORAGE_KEY);
}

export function hasGeminiApiKey(): boolean {
  return Boolean(getGeminiApiKey());
}
