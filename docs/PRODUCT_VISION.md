# Product vision and engineering scope

## User personas
- QA engineer: author, execute and compare repeatable API checks.
- Backend developer: detect contract regressions before merge.
- SRE: monitor service health and investigate reliability trends.
- Engineering lead: review release readiness evidence.

## Implemented in this package
Real HTTP request execution; status, JSON-path and latency assertions; durable run history; basic aggregate analytics; JSON Schema snapshot hashing and a focused top-level compatibility diff; deterministic test-case suggestions from a single OpenAPI path-item; sample commerce API; React dashboard; CI test workflow.

## Not implemented yet
Do not present the following as available functionality until it is built and tested: recurring monitor scheduler, alert integrations, full OpenAPI importer and `$ref` resolver, semantic contract analysis at arbitrary nested paths, LLM-powered test generation, OAuth credential vault, multi-tenant RBAC, distributed load generation, cloud deployment, GitHub PR release gate, trace ingestion and enterprise audit logs.

## Quality bar for each next milestone
1. A user-visible workflow exists, not just a backend placeholder.
2. Unit tests cover normal, edge and failure cases.
3. Integration tests use the demo API.
4. API and UI errors are understandable.
5. Security and resource limits are reviewed.
6. README and screenshots match the shipped behavior.
7. A clean install and deployment are verified.
