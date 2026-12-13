import { config } from "./config";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type DependencyStatus = {
  status: "up" | "down";
  latency_ms: number | null;
  error: string | null;
};

export type HealthResponse = {
  status: "ok";
  app: string;
  version: string;
  environment: string;
  timestamp: string;
};

export type ReadinessResponse = {
  status: "ready" | "not_ready";
  checks: { database: DependencyStatus };
  timestamp: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<{ status: number; data: T }> {
  let response: Response;
  try {
    response = await fetch(`${config.apiBaseUrl}${path}`, {
      ...init,
      headers: { Accept: "application/json", ...init?.headers },
    });
  } catch {
    throw new ApiError("Backend is unreachable", null);
  }
  const data = (await response.json().catch(() => null)) as T | null;
  if (!response.ok && response.status !== 503) {
    throw new ApiError(`Request failed with status ${response.status}`, response.status);
  }
  // 503 from readiness is a valid "not ready" body; any other response must carry a JSON body.
  if (data === null) {
    throw new ApiError("Backend returned an invalid response", response.status);
  }
  return { status: response.status, data };
}

export const api = {
  health: () => request<HealthResponse>("/health"),
  readiness: () => request<ReadinessResponse>("/health/ready"),
};
