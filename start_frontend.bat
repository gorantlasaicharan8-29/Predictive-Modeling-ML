@echo off
echo ========================================
echo  Predictive Modeling ML Platform
echo  Starting Frontend (React + Vite)
echo ========================================
cd /d "%~dp0frontend"
echo Starting Vite dev server on http://localhost:5173
npm run dev
pause
