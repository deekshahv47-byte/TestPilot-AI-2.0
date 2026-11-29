$ErrorActionPreference = 'Stop'
Write-Host 'Start backend in terminal 1: cd backend; py -m venv .venv; .\.venv\Scripts\Activate.ps1; pip install -r requirements.txt; uvicorn app.main:app --reload --port 8000'
Write-Host 'Start sample API in terminal 2: cd backend; .\.venv\Scripts\Activate.ps1; uvicorn sample_api:app --reload --port 8001'
Write-Host 'Start frontend in terminal 3: cd frontend; npm install; npm run dev'
