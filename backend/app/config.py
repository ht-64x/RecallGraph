"""Application settings loaded from the repository root .env file."""

from functools import lru_cache
from pathlib import Path

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT_ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    """Typed application configuration with fail-fast validation."""

    model_config = SettingsConfigDict(
        env_file=ROOT_ENV_FILE,
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str = Field(..., min_length=1)
    llm_api_key: SecretStr = Field(...)
    llm_base_url: str = Field(..., min_length=1)
    llm_model: str = Field(..., min_length=1)

    @field_validator("llm_api_key")
    @classmethod
    def validate_llm_api_key(cls, value: SecretStr) -> SecretStr:
        """Reject empty or whitespace-only API keys at startup."""
        if not value.get_secret_value().strip():
            raise ValueError("LLM_API_KEY must not be empty or whitespace")
        return value


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()
