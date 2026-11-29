from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.db.database import Base, engine, get_db
from app.db.models import TestRun, ContractSnapshot
from app.schemas.test import TestRequest, ContractRequest
from app.engine.runner import execute_test
from app.engine.safety import UnsafeTarget
from app.services.contracts import fingerprint, compare_contracts
from app.engine.generator import generate_cases

Base.metadata.create_all(bind=engine)
app = FastAPI(title="TestPilot AI API", version="2.0.0", description="API quality engineering, automated checks and contract intelligence")
app.add_middleware(
    CORSMiddleware,
   allow_origins=[
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "http://127.0.0.1:5175",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.get("/health")
def health(): return {"status": "healthy", "service": "testpilot-ai", "version": "2.0.0"}

@app.post("/api/v1/tests/run")
async def run_test(spec: TestRequest, db: Session = Depends(get_db)):
    try: result = await execute_test(spec)
    except UnsafeTarget as exc: raise HTTPException(status_code=400, detail=str(exc))
    record = TestRun(name=spec.name, target_url=spec.url, method=spec.method, status=result["status"], status_code=result["status_code"], duration_ms=result["duration_ms"], assertions=result["assertions"], response_excerpt=result["response_excerpt"], error=result["error"])
    db.add(record); db.commit(); db.refresh(record)
    return {"id": record.id, **result, "name": record.name, "url": record.target_url, "method": record.method}

@app.get("/api/v1/runs")
def list_runs(limit: int = 50, db: Session = Depends(get_db)):
    if not 1 <= limit <= 200: raise HTTPException(400, "limit must be between 1 and 200")
    rows = db.query(TestRun).order_by(desc(TestRun.created_at)).limit(limit).all()
    return [{"id": r.id, "name": r.name, "url": r.target_url, "method": r.method, "status": r.status, "status_code": r.status_code, "duration_ms": r.duration_ms, "created_at": r.created_at.isoformat()} for r in rows]

@app.get("/api/v1/analytics/summary")
def analytics(db: Session = Depends(get_db)):
    rows = db.query(TestRun).all(); total = len(rows); passed = sum(r.status == "passed" for r in rows)
    durations = [r.duration_ms for r in rows if r.duration_ms is not None]
    return {"total_runs": total, "passed": passed, "failed": sum(r.status == "failed" for r in rows), "errors": sum(r.status == "error" for r in rows), "pass_rate": round(passed / total * 100, 2) if total else 0, "average_response_ms": round(sum(durations) / len(durations), 2) if durations else None}

@app.post("/api/v1/contracts/snapshot")
def save_contract(payload: ContractRequest, db: Session = Depends(get_db)):
    fp = fingerprint(payload.schema_json)
    previous = db.query(ContractSnapshot).filter(ContractSnapshot.name == payload.name).order_by(desc(ContractSnapshot.id)).first()
    changes = compare_contracts(previous.schema_json, payload.schema_json) if previous else []
    snap = ContractSnapshot(name=payload.name, schema_json=payload.schema_json, fingerprint=fp)
    db.add(snap); db.commit(); db.refresh(snap)
    return {"snapshot_id": snap.id, "fingerprint": fp, "previous_snapshot": previous.id if previous else None, "changes": changes, "breaking_changes": sum(c["type"] == "breaking" for c in changes)}

@app.get("/api/v1/contracts/{name}/history")
def contract_history(name: str, db: Session = Depends(get_db)):
    rows = db.query(ContractSnapshot).filter(ContractSnapshot.name == name).order_by(desc(ContractSnapshot.id)).limit(20).all()
    return [{"id": r.id, "fingerprint": r.fingerprint, "created_at": r.created_at.isoformat()} for r in rows]

@app.post("/api/v1/tests/generate")
def generate_tests(payload: dict):
    """Generate deterministic starter cases from one OpenAPI path-item object."""
    path = payload.get("path")
    operation = payload.get("operation")
    if not isinstance(path, str) or not isinstance(operation, dict):
        raise HTTPException(400, "Provide 'path' and an OpenAPI path-item 'operation' object")
    return {"generation_mode": "deterministic-baseline", "notice": "Review generated expectations against your API contract. No external AI model is called.", "cases": generate_cases(path, operation)}
