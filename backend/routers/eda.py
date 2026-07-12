"""
EDA Router - generates chart data for exploratory data analysis.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import pandas as pd
import numpy as np
import json

from services import data_service

router = APIRouter()


class ChartRequest(BaseModel):
    chart_type: str
    x_col: Optional[str] = None
    y_col: Optional[str] = None
    color_col: Optional[str] = None


def safe_json(obj):
    """Convert numpy types to Python native for JSON serialization."""
    if isinstance(obj, (np.integer,)):
        return int(obj)
    if isinstance(obj, (np.floating,)):
        return float(obj)
    if isinstance(obj, np.ndarray):
        return obj.tolist()
    raise TypeError(f"Object of type {type(obj)} is not JSON serializable")


@router.get("/columns")
def get_columns():
    """Get numeric and categorical columns for EDA."""
    df = data_service.get_processed_df()
    if df is None:
        raise HTTPException(status_code=404, detail="No dataset uploaded yet.")
    
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    categorical_cols = df.select_dtypes(exclude=[np.number]).columns.tolist()
    
    return {
        "all_columns": list(df.columns),
        "numeric_columns": numeric_cols,
        "categorical_columns": categorical_cols
    }


@router.post("/chart")
def generate_chart(request: ChartRequest):
    """Generate chart data based on chart type."""
    df = data_service.get_processed_df()
    if df is None:
        raise HTTPException(status_code=404, detail="No dataset uploaded yet.")
    
    chart_type = request.chart_type
    x_col = request.x_col
    y_col = request.y_col
    
    try:
        if chart_type == "histogram":
            col = x_col or df.select_dtypes(include=[np.number]).columns[0]
            values = df[col].dropna().tolist()
            counts, bins = np.histogram(values, bins=30)
            return {
                "type": "histogram",
                "data": {
                    "x": bins[:-1].tolist(),
                    "y": counts.tolist(),
                    "column": col
                }
            }
        
        elif chart_type == "scatter":
            num_cols = df.select_dtypes(include=[np.number]).columns.tolist()
            x = x_col or (num_cols[0] if len(num_cols) > 0 else None)
            y = y_col or (num_cols[1] if len(num_cols) > 1 else num_cols[0])
            if x is None or y is None:
                raise HTTPException(status_code=400, detail="Need numeric columns for scatter plot.")
            return {
                "type": "scatter",
                "data": {
                    "x": df[x].tolist(),
                    "y": df[y].tolist(),
                    "x_col": x,
                    "y_col": y
                }
            }
        
        elif chart_type == "box":
            col = x_col or df.select_dtypes(include=[np.number]).columns[0]
            values = df[col].dropna()
            q1 = float(values.quantile(0.25))
            q3 = float(values.quantile(0.75))
            return {
                "type": "box",
                "data": {
                    "column": col,
                    "min": float(values.min()),
                    "q1": q1,
                    "median": float(values.median()),
                    "q3": q3,
                    "max": float(values.max()),
                    "values": values.tolist()
                }
            }
        
        elif chart_type == "bar":
            col = x_col or df.select_dtypes(exclude=[np.number]).columns[0] if len(df.select_dtypes(exclude=[np.number]).columns) > 0 else df.columns[0]
            counts = df[col].value_counts().head(20)
            return {
                "type": "bar",
                "data": {
                    "labels": counts.index.tolist(),
                    "values": [int(v) for v in counts.values],
                    "column": col
                }
            }
        
        elif chart_type == "pie":
            col = x_col or df.select_dtypes(exclude=[np.number]).columns[0] if len(df.select_dtypes(exclude=[np.number]).columns) > 0 else df.columns[0]
            counts = df[col].value_counts().head(10)
            return {
                "type": "pie",
                "data": {
                    "labels": counts.index.tolist(),
                    "values": [int(v) for v in counts.values],
                    "column": col
                }
            }
        
        elif chart_type == "line":
            num_cols = df.select_dtypes(include=[np.number]).columns.tolist()
            y = y_col or (num_cols[0] if num_cols else None)
            if y is None:
                raise HTTPException(status_code=400, detail="Need numeric column for line chart.")
            return {
                "type": "line",
                "data": {
                    "x": list(range(len(df))),
                    "y": df[y].ffill().bfill().tolist(),
                    "column": y
                }
            }
        
        elif chart_type == "correlation":
            num_df = df.select_dtypes(include=[np.number])
            if num_df.shape[1] < 2:
                raise HTTPException(status_code=400, detail="Need at least 2 numeric columns for correlation heatmap.")
            corr = num_df.corr().round(3)
            return {
                "type": "correlation",
                "data": {
                    "columns": corr.columns.tolist(),
                    "matrix": corr.values.tolist()
                }
            }
        
        elif chart_type == "count":
            col = x_col or df.select_dtypes(exclude=[np.number]).columns[0] if len(df.select_dtypes(exclude=[np.number]).columns) > 0 else df.columns[0]
            counts = df[col].value_counts().head(20)
            return {
                "type": "count",
                "data": {
                    "labels": counts.index.tolist(),
                    "values": [int(v) for v in counts.values],
                    "column": col
                }
            }
        
        elif chart_type == "distribution":
            col = x_col or df.select_dtypes(include=[np.number]).columns[0]
            values = df[col].dropna()
            counts, bins = np.histogram(values, bins=20)
            return {
                "type": "distribution",
                "data": {
                    "x": bins[:-1].tolist(),
                    "y": counts.tolist(),
                    "column": col,
                    "mean": float(values.mean()),
                    "std": float(values.std()),
                }
            }
        
        else:
            raise HTTPException(status_code=400, detail=f"Unknown chart type: {chart_type}")
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chart generation failed: {str(e)}")
