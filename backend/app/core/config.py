
from pydantic import ConfigDict
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "TestPilot AI"
    database_url: str = "sqlite:///./testpilot.db"
    request_timeout_seconds: float = 10.0
    max_response_bytes: int = 2_000_000
    allow_private_targets: bool = True

    cors_origins: str = (
        "http://localhost:5173,"
        "http://localhost:5174,"
        "http://localhost:5175,"
        "http://127.0.0.1:5173,"
        "http://127.0.0.1:5174,"
        "http://127.0.0.1:5175"
    )

    allowed_target_hosts: str = ""

    model_config = ConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origin_list(self) -> list[str]:
        origins = [
            origin.strip().rstrip("/")
            for origin in self.cors_origins.split(",")
            if origin.strip()
        ]

        production_origin = "https://test-pilot-ai-2-0.vercel.app"

        if production_origin not in origins:
            origins.append(production_origin)

        return origins

    @property
    def allowed_target_host_list(self) -> list[str]:
        return [
            host.strip().lower()
            for host in self.allowed_target_hosts.split(",")
            if host.strip()
        ]


settings = Settings()
