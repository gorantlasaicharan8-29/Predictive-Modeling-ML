@echo off
echo ========================================
echo  Predictive Modeling ML Platform
echo  Starting Backend (FastAPI)
echo ========================================
cd /d "%~dp0backend"
echo Starting FastAPI on http://localhost:8000
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
pause
