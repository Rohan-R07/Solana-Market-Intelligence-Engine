const DEFAULT_API_BASE_URL = "http://localhost:8000/api/v1";

/** Single source of truth for runtime configuration. Components must not read import.meta.env directly. */
export const config = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? DEFAULT_API_BASE_URL,
};
