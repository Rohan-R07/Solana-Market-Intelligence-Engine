import { useCallback, useEffect, useState } from "react";
import { api, ApiError, type HealthResponse, type ReadinessResponse } from "./api";

export type HealthState =
  | { phase: "loading" }
  | {
      phase: "loaded";
      health: HealthResponse;
      readiness: ReadinessResponse;
      httpStatus: number;
      checkedAt: Date;
    }
  | { phase: "error"; message: string; checkedAt: Date };

/** Fetches liveness and readiness. Re-fetches when `refresh` is called. */
export function useHealth(): HealthState & { refresh: () => void } {
  const [state, setState] = useState<HealthState>({ phase: "loading" });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((prev) => (prev.phase === "loaded" ? prev : { phase: "loading" }));

    (async () => {
      try {
        const [health, ready] = await Promise.all([api.health(), api.readiness()]);
        if (!cancelled) {
          setState({
            phase: "loaded",
            health: health.data,
            readiness: ready.data,
            httpStatus: ready.status,
            checkedAt: new Date(),
          });
        }
      } catch (error) {
        if (!cancelled) {
          const message = error instanceof ApiError ? error.message : "Unexpected error";
          setState({ phase: "error", message, checkedAt: new Date() });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [tick]);

  const refresh = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, refresh };
}
