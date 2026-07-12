"""
Preprocessing Router - handles data cleaning, encoding, scaling, and outlier detection.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder, StandardScaler, MinMaxScaler

from services import data_service

router = APIRouter()


class PreprocessingRequest(BaseModel):
    steps: List[dict]  # List of preprocessing steps to apply


@router.get("/options")
def get_preprocessing_options():
    """Return available preprocessing options and current dataset status."""
    df = data_service.get_processed_df()
    if df is None:
        raise HTTPException(status_code=404, detail="No dataset uploaded yet.")
    
    info = data_service.get_dataset_info(df)
    
    # Identify numeric and categorical columns
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    categorical_cols = df.select_dtypes(exclude=[np.number]).columns.tolist()
    
    return {
        "numeric_columns": numeric_cols,
        "categorical_columns": categorical_cols,
        "missing_values": info["missing_values"],
        "total_missing": info["total_missing"],
        "duplicates": info["duplicates"],
        "current_shape": info["shape"],
        "preprocessing_log": data_service.get_state().get("preprocessing_log", [])
    }


@router.post("/apply")
def apply_preprocessing(request: PreprocessingRequest):
    """Apply a list of preprocessing steps to the dataset."""
    df = data_service.get_processed_df()
    if df is None:
        raise HTTPException(status_code=404, detail="No dataset uploaded yet.")
    
    df = df.copy()
    state = data_service.get_state()
    log = state.get("preprocessing_log", [])
    applied = []
    
    for step in request.steps:
        action = step.get("action")
        
        try:
            if action == "remove_duplicates":
                before = len(df)
                df = df.drop_duplicates()
                removed = before - len(df)
                msg = f"Removed {removed} duplicate rows"
                log.append(msg)
                applied.append(msg)

            elif action == "fill_missing_mean":
                cols = step.get("columns", df.select_dtypes(include=[np.number]).columns.tolist())
                for col in cols:
                    if col in df.columns and df[col].isnull().any():
                        df[col] = df[col].fillna(df[col].mean())
                msg = f"Filled missing values with mean in: {', '.join(cols)}"
                log.append(msg)
                applied.append(msg)

            elif action == "fill_missing_median":
                cols = step.get("columns", df.select_dtypes(include=[np.number]).columns.tolist())
                for col in cols:
                    if col in df.columns and df[col].isnull().any():
                        df[col] = df[col].fillna(df[col].median())
                msg = f"Filled missing values with median in: {', '.join(cols)}"
                log.append(msg)
                applied.append(msg)

            elif action == "fill_missing_mode":
                cols = step.get("columns", df.columns.tolist())
                for col in cols:
                    if col in df.columns and df[col].isnull().any():
                        df[col] = df[col].fillna(df[col].mode()[0])
                msg = f"Filled missing values with mode in: {', '.join(cols)}"
                log.append(msg)
                applied.append(msg)

            elif action == "remove_missing_rows":
                before = len(df)
                df = df.dropna()
                removed = before - len(df)
                msg = f"Removed {removed} rows with missing values"
                log.append(msg)
                applied.append(msg)

            elif action == "label_encoding":
                cols = step.get("columns", df.select_dtypes(exclude=[np.number]).columns.tolist())
                le = LabelEncoder()
                for col in cols:
                    if col in df.columns:
                        df[col] = le.fit_transform(df[col].astype(str))
                        state["label_encoder_classes"][col] = le.classes_.tolist()
                msg = f"Applied Label Encoding to: {', '.join(cols)}"
                log.append(msg)
                applied.append(msg)

            elif action == "one_hot_encoding":
                cols = step.get("columns", df.select_dtypes(exclude=[np.number]).columns.tolist())
                df = pd.get_dummies(df, columns=cols, drop_first=False)
                msg = f"Applied One-Hot Encoding to: {', '.join(cols)}"
                log.append(msg)
                applied.append(msg)

            elif action == "standard_scaling":
                cols = step.get("columns", df.select_dtypes(include=[np.number]).columns.tolist())
                scaler = StandardScaler()
                df[cols] = scaler.fit_transform(df[cols])
                msg = f"Applied StandardScaler to: {', '.join(cols)}"
                log.append(msg)
                applied.append(msg)

            elif action == "minmax_scaling":
                cols = step.get("columns", df.select_dtypes(include=[np.number]).columns.tolist())
                scaler = MinMaxScaler()
                df[cols] = scaler.fit_transform(df[cols])
                msg = f"Applied MinMaxScaler to: {', '.join(cols)}"
                log.append(msg)
                applied.append(msg)

            elif action == "remove_outliers_iqr":
                cols = step.get("columns", df.select_dtypes(include=[np.number]).columns.tolist())
                before = len(df)
                for col in cols:
                    if col in df.columns:
                        Q1 = df[col].quantile(0.25)
                        Q3 = df[col].quantile(0.75)
                        IQR = Q3 - Q1
                        df = df[(df[col] >= Q1 - 1.5 * IQR) & (df[col] <= Q3 + 1.5 * IQR)]
                removed = before - len(df)
                msg = f"Removed {removed} outliers using IQR method from: {', '.join(cols)}"
                log.append(msg)
                applied.append(msg)

            elif action == "remove_outliers_zscore":
                cols = step.get("columns", df.select_dtypes(include=[np.number]).columns.tolist())
                before = len(df)
                for col in cols:
                    if col in df.columns:
                        z_scores = np.abs((df[col] - df[col].mean()) / df[col].std())
                        df = df[z_scores < 3]
                removed = before - len(df)
                msg = f"Removed {removed} outliers using Z-Score method from: {', '.join(cols)}"
                log.append(msg)
                applied.append(msg)

        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Error applying '{action}': {str(e)}")
    
    data_service.set_processed_df(df)
    state["preprocessing_log"] = log
    
    info = data_service.get_dataset_info(df)
    preview = data_service.df_to_records(df, 10)
    
    return {
        "success": True,
        "applied_steps": applied,
        "preprocessing_log": log,
        "info": info,
        "preview": preview,
        "columns": list(df.columns)
    }


@router.post("/reset")
def reset_preprocessing():
    """Reset dataset to original uploaded version."""
    raw = data_service.get_raw_df()
    if raw is None:
        raise HTTPException(status_code=404, detail="No dataset uploaded yet.")
    
    data_service.set_processed_df(raw.copy())
    state = data_service.get_state()
    state["preprocessing_log"] = []
    
    return {"success": True, "message": "Dataset reset to original state."}
