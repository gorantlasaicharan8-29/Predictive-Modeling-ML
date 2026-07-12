# Predictive Modeling Using Machine Learning

A full-stack, AI-powered machine learning platform for end-to-end supervised ML workflows.

## Quick Start

### 1. Start the Backend (Python FastAPI)
```bash
# Open a new terminal
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Start the Frontend (React + Vite)
```bash
# Open another terminal
cd frontend
npm install
npm run dev
```

### 3. Open in Browser
Visit: **http://localhost:5173**

---

## Or use the batch scripts (Windows):
- Double-click `start_backend.bat`
- Double-click `start_frontend.bat`

---

## Project Structure
```
├── backend/
│   ├── main.py              # FastAPI entry point
│   ├── requirements.txt     # Python dependencies
│   ├── routers/             # API route handlers
│   │   ├── dataset.py       # CSV upload & info
│   │   ├── preprocess.py    # Data cleaning
│   │   ├── eda.py           # Chart generation
│   │   ├── model.py         # Training & evaluation
│   │   ├── predict.py       # Predictions
│   │   └── report.py        # PDF reports
│   ├── services/            # Business logic
│   │   ├── data_service.py  # Dataset management
│   │   ├── ml_service.py    # ML operations
│   │   └── report_service.py# PDF generation
│   ├── uploads/             # Uploaded CSV files
│   ├── models/              # Saved .joblib models
│   └── reports/             # Generated PDF reports
│
└── frontend/
    ├── src/
    │   ├── pages/           # 13 application pages
    │   ├── components/      # Reusable UI components
    │   ├── store/           # Zustand global state
    │   └── api/             # Axios API client
    ├── package.json
    └── vite.config.js
```

## Features
- CSV dataset upload with drag-and-drop
- Data preprocessing (missing values, encoding, scaling, outliers)
- 9+ interactive EDA chart types
- Feature selection with correlation analysis
- Train-test split configuration
- 5 ML algorithms (3 regression + 2 classification)
- Comprehensive evaluation metrics
- Model comparison table
- Real-time predictions with probability distribution
- Feature importance visualization
- PDF report generation
- Dark/Light mode
- Responsive design

## Requirements
- Python 3.9+
- Node.js 18+
