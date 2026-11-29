# TestPilot AI 2.0 — API Quality Intelligence Platform

A full-stack API quality platform designed to execute API tests, validate response assertions, detect contract changes, generate baseline test cases, and evaluate response-time thresholds.

## Features

- **API Test Runner:** Execute HTTP requests with configurable methods, headers, query parameters, JSON bodies, and assertions.
- **Contract Guardian:** Save JSON schema snapshots, compare versions, and identify potentially breaking changes.
- **Test Generator:** Generate deterministic positive and negative baseline test cases from OpenAPI path-item definitions.
- **Performance Lab:** Measure individual API response times and validate configurable thresholds.
- **Live Monitoring:** Review recorded test executions and summary metrics.
- **Execution History:** Persist test results and inspect previous runs.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| Validation | Pydantic |
| HTTP Client | HTTPX |
| Testing | Pytest |

## Project Structure

```text
testpilot-ai-2/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── engine/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   └── tests/
├── frontend/
│   ├── src/
│   ├── package.json
│   └── index.html
├── pytest.ini
└── README.md
```

## Getting Started

### 1. Backend Setup

Create and activate a virtual environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Install backend dependencies:

```powershell
pip install -r backend/requirements.txt
```

Start the API:

```powershell
uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8001
```

Backend health endpoint:

`http://127.0.0.1:8001/health`

Interactive API documentation:

`http://127.0.0.1:8001/docs`

### 2. Frontend Setup

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open:

`http://localhost:5174/`

### 3. Run Automated Tests

From the project root:

```powershell
pytest -q
```

## API Capabilities

| Endpoint | Purpose |
|---|---|
| `GET /health` | Backend health check |
| `POST /api/v1/tests/run` | Execute API test |
| `GET /api/v1/runs` | Retrieve execution history |
| `GET /api/v1/analytics/summary` | Retrieve test metrics |
| `POST /api/v1/contracts/snapshot` | Save and compare contract snapshots |
| `GET /api/v1/contracts/{name}/history` | Retrieve contract history |
| `POST /api/v1/tests/generate` | Generate baseline test cases |

## Current Implementation Notes

- Test generation uses deterministic baseline rules; it does not call an external AI model.
- Performance Lab measures individual request latency; it is not a full load-testing engine.
- Live Monitoring currently displays persisted execution history and metrics rather than continuous streaming alerts.
- Generated test expectations should be reviewed against the target API contract before use.
- Only test APIs you own or are authorized to access.

## Automated Testing

Backend test suite currently verified:

- **7 tests passed**
- Contract comparison and fingerprinting
- Target safety validation

## Future Improvements

- Full load and stress testing
- AI-assisted test generation
- Scheduled test execution
- Real-time monitoring and alerting
- Authentication and team workspaces
- CI/CD integration

## Author

Developed as a full-stack software engineering project to explore API quality engineering, backend development, automated testing, and modern frontend design.