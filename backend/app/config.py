from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # Google Gemini
    google_api_key: str = ""

    # Tavily Search
    tavily_api_key: str = ""

    # Database
    database_url: str = "sqlite+aiosqlite:///./ventureledns.db"

    # App
    app_env: str = "development"
    cors_origins: str = "http://localhost:3000"

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.cors_origins.split(",")]


import os
settings = Settings()

# Propagate keys to environment variables so that libraries (like LangChain Google GenAI and Tavily) can find them
if settings.google_api_key:
    os.environ.setdefault("GOOGLE_API_KEY", settings.google_api_key)
if settings.tavily_api_key:
    os.environ.setdefault("TAVILY_API_KEY", settings.tavily_api_key)

