import { Card, PageHeader, StatRow, StatusBadge } from "../components/ui";
import { config } from "../lib/config";
import { useHealth } from "../lib/useHealth";

export function Overview() {
  const state = useHealth();
  const loading = state.phase === "loading";
  const loaded = state.phase === "loaded" ? state : null;
  const dbStatus = loaded?.readiness.checks.database;

  return (
    <>
      <PageHeader title="Overview" description="System status for the intelligence platform." />
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={state.refresh}
          disabled={loading}
          className="rounded-md border border-border px-3 py-1.5 text-sm text-muted hover:text-text disabled:opacity-50"
        >
          {loading ? "Checking…" : "Refresh"}
        </button>
      </div>

      {state.phase === "error" && (
        <div role="alert" className="mb-4 rounded-md border border-bad/40 bg-bad/10 px-4 py-3 text-sm text-bad">
          Could not reach the backend at <code className="font-mono">{config.apiBaseUrl}</code>: {state.message}. Check
          that the FastAPI server is running.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card title="Backend">
          <StatRow
            label="API connection"
            value={
              loading ? (
                <StatusBadge tone="neutral">Checking</StatusBadge>
              ) : loaded ? (
                <StatusBadge tone="ok">Online</StatusBadge>
              ) : (
                <StatusBadge tone="bad">Offline</StatusBadge>
              )
            }
          />
          <StatRow label="Service" value={loaded?.health.app ?? "—"} />
          <StatRow label="Version" value={loaded?.health.version ?? "—"} />
          <StatRow label="Environment" value={loaded?.health.environment ?? "—"} />
        </Card>

        <Card title="Database">
          <StatRow
            label="PostgreSQL"
            value={
              dbStatus?.status === "up" ? (
                <StatusBadge tone="ok">Connected</StatusBadge>
              ) : dbStatus?.status === "down" ? (
                <StatusBadge tone="bad">Unavailable</StatusBadge>
              ) : (
                <StatusBadge tone="neutral">Unknown</StatusBadge>
              )
            }
          />
          <StatRow label="Latency" value={dbStatus?.latency_ms != null ? `${dbStatus.latency_ms} ms` : "—"} />
          <StatRow label="Readiness" value={loaded ? loaded.readiness.status.replace("_", " ") : "—"} />
        </Card>

        <Card title="API response">
          <StatRow label="Readiness HTTP status" value={loaded ? loaded.httpStatus : "—"} />
          <StatRow label="Last successful check" value={loaded ? loaded.checkedAt.toLocaleTimeString() : "—"} />
          <StatRow label="Endpoint" value={<code className="font-mono text-xs">{config.apiBaseUrl}/health/ready</code>} />
        </Card>
      </div>

      <div className="mt-6">
        <Card title="Modules">
          <p className="text-sm text-muted">
            Token discovery, wallet intelligence, market analysis, predictions and paper trading are not implemented yet.
            They will appear here as their cycles are delivered.
          </p>
        </Card>
      </div>
    </>
  );
}
