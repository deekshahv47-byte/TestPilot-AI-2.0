# TestPilot AI 2.0 — API Quality & Reliability Intelligence

A full-stack portfolio project for API quality engineering. It combines a FastAPI backend, React/TypeScript dashboard, real HTTP execution, assertion checks, persistent run history, basic analytics, JSON-schema contract snapshots/diffs, a deterministic OpenAPI test-design baseline, a sample commerce API, Docker Compose and GitHub Actions CI.
## Dashboard Preview

![TestPilot AI Dashboard](docs/screenshots/overview.jpg)
> **Honest capability statement:** This package is a functional engineering foundation, not a finished enterprise SaaS. The current implementation includes real request execution, status/JSON-path/latency assertions, SQLite persistence, contract snapshot comparison and a React dashboard. Advanced LLM-powered generation, scheduled monitoring workers, distributed load testing, full OpenAPI importer, OAuth flows, team RBAC and release integrations are roadmap items and are not represented as implemented features.

## Architecture

```mermaid
flowchart LR
  UI[React + TypeScript] --> API[FastAPI service]
  API --> RUN[HTTP execution engine]
  API --> CONTRACT[Contract diff engine]
  API --> GEN[Deterministic test designer]
  RUN --> TARGET[Authorized REST API]
  API --> DB[(SQLite / PostgreSQL-ready SQLAlchemy)]
  DEMO[ShopDemo API] --> RUN
```

## Features implemented

- Execute GET, POST, PUT, PATCH, DELETE, HEAD and OPTIONS requests.
- Configure headers, query parameters and JSON request bodies through the API.
- Assert expected status code, JSON path equality and maximum response time.
- Persist executions and view run history and summary analytics.
- Save JSON Schema snapshots and detect removed properties, type changes, new properties and newly required properties.
- Generate starter negative/positive test ideas from a supplied OpenAPI path-item object (deterministic baseline; no LLM call).
- React dashboard with live run execution, results and history.
- Sample e-commerce API and backend tests.
- Docker Compose and GitHub Actions CI.

## Quick start — Windows PowerShell

### 1. Start backend

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 2. Start sample API in a second terminal

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn sample_api:app --reload --port 8001
```

### 3. Start dashboard in a third terminal

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The dashboard quick-check URL defaults to `http://localhost:8001/health`.

API docs: http://localhost:8000/docs  
Sample API docs: http://localhost:8001/docs

## Run tests

```powershell
cd backend
pytest -q --cov=app --cov-report=term-missing
```

## Docker

From the repository root:

```bash
docker compose up --build
```

Backend: http://localhost:8000  
Demo API: http://localhost:8001  
Swagger docs: http://localhost:8000/docs

## API examples

### Execute a test

```bash
curl -X POST http://localhost:8000/api/v1/tests/run \
  -H 'Content-Type: application/json' \
  -d '{"name":"health check","url":"http://localhost:8001/health","method":"GET","assertions":{"status_code":200,"json_path":"status","equals":"ok","max_response_ms":1000}}'
```

### Save and compare a contract snapshot

```bash
curl -X POST http://localhost:8000/api/v1/contracts/snapshot \
  -H 'Content-Type: application/json' \
  -d '{"name":"product-response","schema":{"type":"object","properties":{"id":{"type":"integer"},"name":{"type":"string"}}}}'
```

Repeat with a changed schema to see contract differences.

## Safety notes

- Only test systems you own or are explicitly authorized to assess.
- Do not put secrets in URLs. Use headers or a secrets manager in a production deployment.
- The local demo permits private/loopback targets for localhost development. **Before public deployment, set `ALLOW_PRIVATE_TARGETS=false`, add an explicit destination allowlist, enforce DNS/IP checks after redirects, rate-limit users and isolate outbound execution.** The current runner does not follow redirects.
- Never run untrusted user-supplied code. This product sends HTTP requests only.
- Do not use real payment credentials or perform real financial transactions in the demo.

## Roadmap to enterprise-grade

1. Full OpenAPI 3.0/3.1 import, `$ref` resolution and schema-derived payload generation.
2. Optional LLM adapter (provider-agnostic) with deterministic fallback, prompt/version logging and human approval.
3. Async job queue (Redis + Celery/RQ), scheduled monitors and alert delivery.
4. Contract compatibility engine for nested schemas, enums, required fields, response codes and semantic versioning.
5. Safe performance tests with concurrency caps, duration limits and explicit target ownership confirmation.
6. Authentication profiles: API key, Basic, Bearer and OAuth2 client credentials with encrypted secret storage.
7. Team workspaces, RBAC, audit trail and PostgreSQL migrations.
8. Release gates and GitHub pull-request status checks.
9. OpenTelemetry traces, structured logs and Prometheus metrics.
10. SBOM, dependency scanning, SAST/DAST pipeline and threat model.

## Interview discussion points

- Why use an async HTTP client for concurrent I/O-bound API execution?
- How do contract snapshots detect breaking changes?
- How would you mitigate SSRF when users submit target URLs?
- Why should test generation be deterministic and reviewable?
- How would you isolate scheduled test jobs and store credentials securely?
- How do latency percentiles differ from averages?

## License

MIT — see LICENSE.
