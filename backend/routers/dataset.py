"""
Dataset Router - handles CSV upload, preview, and info.
"""
from fastapi import APIRouter, UploadFile, File, HTTPException
import pandas as pd
import io
import os

from services import data_service

router = APIRouter()


@router.post("/upload")
async def upload_dataset(file: UploadFile = File(...)):
    """Upload a CSV file and parse it."""
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported.")
    
    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))
        
        if df.empty:
            raise HTTPException(status_code=400, detail="The uploaded CSV is empty.")
        
        # Save file to disk
        save_path = os.path.join("uploads", file.filename)
        with open(save_path, "wb") as f:
            f.write(contents)
        
        data_service.set_raw_df(df, file.filename)
        info = data_service.get_dataset_info(df)
        preview = data_service.df_to_records(df, 10)
        
        return {
            "success": True,
            "message": f"Dataset '{file.filename}' uploaded successfully.",
            "info": info,
            "preview": preview,
            "columns": list(df.columns)
        }
    except pd.errors.ParserError:
        raise HTTPException(status_code=400, detail="Failed to parse CSV file. Ensure it is valid CSV format.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/info")
def get_dataset_info():
    """Return info about the current dataset."""
    df = data_service.get_processed_df()
    if df is None:
        raise HTTPException(status_code=404, detail="No dataset uploaded yet.")
    
    info = data_service.get_dataset_info(df)
    return info


@router.get("/preview")
def get_dataset_preview(n: int = 10):
    """Return the first n rows of the dataset."""
    df = data_service.get_processed_df()
    if df is None:
        raise HTTPException(status_code=404, detail="No dataset uploaded yet.")
    
    preview = data_service.df_to_records(df, n)
    return {"preview": preview, "columns": list(df.columns)}


@router.get("/stats")
def get_dashboard_stats():
    """Return stats for the dashboard."""
    state = data_service.get_state()
    df = state.get("processed_df")
    
    return {
        "has_dataset": df is not None,
        "filename": state.get("filename"),
        "shape": {"rows": int(df.shape[0]), "columns": int(df.shape[1])} if df is not None else None,
        "trained_model_count": len(state.get("trained_models", {})),
        "task_type": state.get("task_type"),
        "target_column": state.get("target_column"),
        "preprocessing_steps": len(state.get("preprocessing_log", [])),
    }
