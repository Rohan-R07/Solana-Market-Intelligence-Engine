import os

import pytest
from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.main import create_app

TEST_DATABASE_URL = os.environ.get(
    "TEST_DATABASE_URL",
    "postgresql+psycopg://postgres:postgres@localhost:5432/stock_system",
)


@pytest.fixture
def settings() -> Settings:
    return Settings(app_env="test", database_url=TEST_DATABASE_URL, log_level="WARNING")


@pytest.fixture
def client(settings: Settings) -> TestClient:
    app = create_app(settings)
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def unreachable_client() -> TestClient:
    # Port 1 is reserved and will refuse connections, simulating a down database.
    settings = Settings(
        app_env="test",
        database_url="postgresql+psycopg://user:secret@127.0.0.1:1/nodb",
        db_connect_timeout_seconds=1,
        log_level="WARNING",
    )
    app = create_app(settings)
    with TestClient(app, raise_server_exceptions=False) as test_client:
        yield test_client


@pytest.fixture(autouse=True)
def _clear_settings_cache():
    get_settings.cache_clear()
    yield
    get_settings.cache_clear()
