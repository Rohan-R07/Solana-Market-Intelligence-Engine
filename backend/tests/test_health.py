from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app


def test_app_starts_and_exposes_health(client: TestClient) -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["environment"] == "test"
    assert "timestamp" in body


def test_health_does_not_expose_secrets(client: TestClient) -> None:
    body = client.get("/api/v1/health").text
    assert "postgres:postgres" not in body
    assert "database_url" not in body.lower()


def test_readiness_reports_database_up(client: TestClient) -> None:
    response = client.get("/api/v1/health/ready")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ready"
    assert body["checks"]["database"]["status"] == "up"
    assert body["checks"]["database"]["latency_ms"] is not None


def test_readiness_reports_database_down(unreachable_client: TestClient) -> None:
    response = unreachable_client.get("/api/v1/health/ready")
    assert response.status_code == 503
    body = response.json()
    assert body["status"] == "not_ready"
    assert body["checks"]["database"]["status"] == "down"
    # Only the exception class name is returned; no credentials or driver text.
    assert body["checks"]["database"]["error"] is not None
    assert "secret" not in response.text


def test_unknown_route_returns_structured_error(client: TestClient) -> None:
    response = client.get("/api/v1/does-not-exist")
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "http_error"


def test_cors_allows_configured_origin(settings: Settings) -> None:
    app = create_app(settings)
    with TestClient(app) as test_client:
        response = test_client.get(
            "/api/v1/health", headers={"Origin": "http://localhost:5173"}
        )
        assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_cors_rejects_unknown_origin(client: TestClient) -> None:
    response = client.get("/api/v1/health", headers={"Origin": "http://evil.example"})
    assert "access-control-allow-origin" not in response.headers
