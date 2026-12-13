import pytest
from pydantic import ValidationError

from app.config import Settings


def test_cors_origins_parsed_from_comma_string() -> None:
    settings = Settings(cors_origins="http://a.test, http://b.test")  # type: ignore[arg-type]
    assert settings.cors_origins == ["http://a.test", "http://b.test"]


def test_rejects_non_postgres_database_url() -> None:
    with pytest.raises(ValidationError):
        Settings(database_url="sqlite:///./x.db")


def test_rejects_invalid_environment() -> None:
    with pytest.raises(ValidationError):
        Settings(app_env="staging")
