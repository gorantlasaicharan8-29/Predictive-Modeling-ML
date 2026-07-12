"""
Report Router - generates and serves PDF reports.
"""
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
import os

from services import data_service, report_service

router = APIRouter()


@router.get("/generate")
def generate_report():
    """Generate and return a PDF report."""
    state = data_service.get_state()
    df = data_service.get_processed_df()
    
    if df is None:
        raise HTTPException(status_code=404, detail="No dataset uploaded yet.")
    
    # Attach dataset info to state for report
    state["dataset_info"] = data_service.get_dataset_info(df)
    
    try:
        filepath = report_service.generate_pdf_report(state)
        
        if not os.path.exists(filepath):
            raise HTTPException(status_code=500, detail="Report generation failed.")
        
        return FileResponse(
            path=filepath,
            media_type="application/pdf",
            filename=os.path.basename(filepath)
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Report generation error: {str(e)}")
