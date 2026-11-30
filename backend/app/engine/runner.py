
import time
import httpx

from app.schemas.test import TestRequest
from app.engine.safety import validate_target
from app.core.config import settings


def json_path_value(data, path: str):
    current = data

    for part in path.strip("$").strip(".").split("."):
        if not part:
            continue

        if isinstance(current, list):
            current = current[int(part)]
        else:
            current = current[part]

    return current


async def execute_test(spec: TestRequest) -> dict:
    validate_target(
    spec.url,
    settings.allow_private_targets,
    settings.allowed_target_host_list or None,
)

    started = time.perf_counter()

    try:
        async with httpx.AsyncClient(
            timeout=settings.request_timeout_seconds,
            follow_redirects=False
        ) as client:
            response = await client.request(
                spec.method,
                spec.url,
                headers=spec.headers,
                params=spec.params,
                json=spec.body
            )

        duration = (time.perf_counter() - started) * 1000

        checks = {}
        expected = spec.assertions

        if expected.status_code is not None:
            checks["status_code"] = {
                "passed": response.status_code == expected.status_code,
                "expected": expected.status_code,
                "actual": response.status_code
            }

        if expected.max_response_ms is not None:
            checks["response_time"] = {
                "passed": duration <= expected.max_response_ms,
                "limit_ms": expected.max_response_ms,
                "actual_ms": round(duration, 2)
            }

        if expected.json_path:
            try:
                actual = json_path_value(
                    response.json(),
                    expected.json_path
                )

                checks["json_path"] = {
                    "passed": actual == expected.equals,
                    "path": expected.json_path,
                    "expected": expected.equals,
                    "actual": actual
                }

            except Exception as exc:
                checks["json_path"] = {
                    "passed": False,
                    "path": expected.json_path,
                    "error": str(exc)
                }

        passed = (
            response.is_success
            and all(item["passed"] for item in checks.values())
        )

        return {
            "status": "passed" if passed else "failed",
            "status_code": response.status_code,
            "duration_ms": round(duration, 2),
            "assertions": checks,
            "response_excerpt": response.text[:4000],
            "error": None
        }

    except (httpx.HTTPError, ValueError) as exc:
        return {
            "status": "error",
            "status_code": None,
            "duration_ms": round(
                (time.perf_counter() - started) * 1000, 2
            ),
            "assertions": {},
            "response_excerpt": "",
            "error": f"{type(exc).__name__}: {exc}"
        }
