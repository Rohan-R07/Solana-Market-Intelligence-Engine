import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

const readyBody = {
  status: "ready",
  checks: { database: { status: "up", latency_ms: 4.2, error: null } },
  timestamp: "2024-01-01T00:00:00Z",
};
const healthBody = {
  status: "ok",
  app: "Solana Meme-Coin Intelligence Engine",
  version: "0.1.0",
  environment: "development",
  timestamp: "2024-01-01T00:00:00Z",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

/** Each call gets a fresh Response, since a Response body can only be read once. */
function mockHealthy() {
  vi.mocked(fetch).mockImplementation(async (input) => {
    const url = String(input);
    return url.endsWith("/health/ready") ? jsonResponse(readyBody) : jsonResponse(healthBody);
  });
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe("App", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the Overview page and shows loading state first", () => {
    vi.mocked(fetch).mockReturnValue(new Promise(() => {}));
    renderAt("/");
    expect(screen.getByRole("heading", { name: "Overview" })).toBeInTheDocument();
    expect(screen.getByText("Checking")).toBeInTheDocument();
  });

  it("loads backend and database health from the API", async () => {
    vi.mocked(fetch).mockImplementation(async (input) => {
      const url = String(input);
      return url.endsWith("/health/ready") ? jsonResponse(readyBody) : jsonResponse(healthBody);
    });
    renderAt("/");
    expect(await screen.findByText("Connected")).toBeInTheDocument();
    expect(screen.getByText("Online")).toBeInTheDocument();
    expect(screen.getByText("4.2 ms")).toBeInTheDocument();
    expect(screen.getByText("ready")).toBeInTheDocument();
  });

  it("reflects a database outage from a 503 readiness response", async () => {
    const notReady = { ...readyBody, status: "not_ready", checks: { database: { status: "down", latency_ms: null, error: "OperationalError" } } };
    vi.mocked(fetch).mockImplementation(async (input) => {
      const url = String(input);
      return url.endsWith("/health/ready") ? jsonResponse(notReady, 503) : jsonResponse(healthBody);
    });
    renderAt("/");
    expect(await screen.findByText("Unavailable")).toBeInTheDocument();
    expect(screen.getByText("Online")).toBeInTheDocument();
  });

  it("shows an error state when the backend is unreachable", async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError("Failed to fetch"));
    renderAt("/");
    expect(await screen.findByRole("alert")).toHaveTextContent("Backend is unreachable");
    expect(screen.getByText("Offline")).toBeInTheDocument();
  });

  it("navigates between pages from the sidebar", async () => {
    mockHealthy();
    renderAt("/");
    await userEvent.click(screen.getByRole("link", { name: "Token Discovery" }));
    expect(screen.getByRole("heading", { name: "Token Discovery" })).toBeInTheDocument();
    expect(screen.getByText("Token ingestion is not implemented yet")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Symbol" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("link", { name: "Paper Trading" }));
    expect(screen.getByRole("heading", { name: "Paper Trading" })).toBeInTheDocument();
  });

  it("refreshes health when Refresh is clicked", async () => {
    mockHealthy();
    renderAt("/");
    await screen.findByText("Connected");
    const callsBefore = vi.mocked(fetch).mock.calls.length;
    await userEvent.click(screen.getByRole("button", { name: "Refresh" }));
    await waitFor(() => expect(vi.mocked(fetch).mock.calls.length).toBeGreaterThan(callsBefore));
  });
});
