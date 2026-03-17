from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    database_url: str
    guardian_api_key: str = ""
    newsdata_api_key: str = ""
    fetch_interval_minutes: int = 30

    # Phase 3+
    telegram_bot_token: str = ""
    anthropic_api_key: str = ""


settings = Settings()
