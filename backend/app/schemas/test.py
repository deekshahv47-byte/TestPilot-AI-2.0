from pydantic import BaseModel, Field, ConfigDict
from typing import Any

class AssertionSpec(BaseModel):
    status_code: int | None = Field(default=None, ge=100, le=599)
    json_path: str | None = None
    equals: Any = None
    max_response_ms: float | None = Field(default=None, gt=0)

class TestRequest(BaseModel):
    name: str = Field(default="API check", max_length=160)
    url: str = Field(min_length=8, max_length=2048)
    method: str = Field(default="GET", pattern="^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)$")
    headers: dict[str, str] = Field(default_factory=dict)
    params: dict[str, str] = Field(default_factory=dict)
    body: dict[str, Any] | list[Any] | None = None
    assertions: AssertionSpec = Field(default_factory=AssertionSpec)

class ContractRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    name: str = Field(min_length=1, max_length=160)
    schema_json: dict[str, Any] = Field(alias="schema")
