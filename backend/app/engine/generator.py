def generate_cases(path: str, operation: dict) -> list[dict]:
    """Deterministic OpenAPI test-design baseline. LLM providers can be added behind this interface."""
    method = next((m.upper() for m in ("get", "post", "put", "patch", "delete") if m in operation), "GET")
    op = operation.get(method.lower(), {})
    cases = [{"name": f"{method} {path} - baseline response", "method": method, "path": path, "category": "positive", "expected_status": 200 if method == "GET" else 201, "rationale": "Checks the documented happy path; verify the expected status against the API contract."}]
    params = op.get("parameters", [])
    for param in params:
        if param.get("required"):
            cases.append({"name": f"Missing required {param.get('name')}", "method": method, "path": path, "category": "negative", "expected_status": 400, "rationale": "Checks server-side validation for a missing required parameter."})
    if "{" in path:
        cases.append({"name": "Unknown resource identifier", "method": method, "path": path.replace(path[path.find("{"):path.find("}")+1], "999999999"), "category": "negative", "expected_status": 404, "rationale": "Checks predictable handling of a non-existent resource."})
    return cases
