from pydantic import ConfigDict
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    app_name: str = "TestPilot AI"
    database_url: str = "sqlite:///./testpilot.db"
    request_timeout_seconds: float = 10.0
    max_response_bytes: int = 2_000_000
    allow_private_targets: bool = True  # local demo only; disable for public deployment
    model_config = ConfigDict(env_file=".env", extra="ignore")

settings = Settings()
