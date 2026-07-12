"""
Predict Router - handles single-row predictions.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Any, Dict
import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder

from services import data_service

router = APIRouter()


class PredictRequest(BaseModel):
    model_name: str
    input_data: Dict[str, Any]


@router.get("/form-fields")
def get_form_fields():
    """Return input form fields based on selected features."""
    state = data_service.get_state()
    df = data_service.get_processed_df()
    
    if df is None:
        raise HTTPException(status_code=404, detail="No dataset uploaded yet.")
    
    features = state.get("feature_columns", [])
    if not features:
        raise HTTPException(status_code=400, detail="No features selected yet.")
    
    fields = []
    for col in features:
        if col not in df.columns:
            continue
        dtype = str(df[col].dtype)
        unique_vals = df[col].nunique()
        
        field = {
            "name": col,
            "dtype": dtype,
            "is_numeric": df[col].dtype in [np.float64, np.float32, np.int64, np.int32],
            "unique_count": int(unique_vals),
        }
        
        # For categorical with few values, provide options
        if not field["is_numeric"] and unique_vals <= 30:
            field["options"] = df[col].dropna().unique().tolist()
        elif field["is_numeric"]:
            field["min"] = float(df[col].min()) if not df[col].isnull().all() else 0
            field["max"] = float(df[col].max()) if not df[col].isnull().all() else 100
            field["mean"] = float(df[col].mean()) if not df[col].isnull().all() else 0
        
        fields.append(field)
    
    trained_models = list(state.get("trained_models", {}).keys())
    
    return {
        "fields": fields,
        "trained_models": trained_models,
        "target_column": state.get("target_column"),
        "task_type": state.get("task_type")
    }


@router.post("/")
def predict(request: PredictRequest):
    """Run prediction on provided input data."""
    state = data_service.get_state()
    trained = state.get("trained_models", {})
    
    if request.model_name not in trained:
        raise HTTPException(status_code=404, detail=f"Model '{request.model_name}' not found.")
    
    model_info = trained[request.model_name]
    model = model_info["model"]
    task_type = model_info["task_type"]
    features = state.get("feature_columns", [])
    
    try:
        # Build input dataframe
        input_df = pd.DataFrame([request.input_data])
        
        # Ensure all features are present
        for col in features:
            if col not in input_df.columns:
                input_df[col] = 0
        
        input_df = input_df[features]
        
        # Encode any categorical columns
        for col in input_df.select_dtypes(exclude=[np.number]).columns:
            le = LabelEncoder()
            df_orig = data_service.get_processed_df()
            le.fit(df_orig[col].astype(str))
            try:
                input_df[col] = le.transform(input_df[col].astype(str))
            except ValueError:
                input_df[col] = 0  # Unknown category -> 0
        
        prediction = model.predict(input_df)
        result_value = prediction[0]
        
        # Convert to Python native
        if isinstance(result_value, (np.integer,)):
            result_value = int(result_value)
        elif isinstance(result_value, (np.floating,)):
            result_value = float(result_value)
        else:
            result_value = str(result_value)
        
        # Inverse encode if label encoding was applied to target
        target_classes = state.get("label_encoder_classes", {}).get(state.get("target_column"))
        if target_classes and isinstance(result_value, int):
            if 0 <= result_value < len(target_classes):
                result_label = target_classes[result_value]
            else:
                result_label = str(result_value)
        else:
            result_label = str(result_value)
        
        response = {
            "success": True,
            "model_name": request.model_name,
            "task_type": task_type,
            "prediction": result_value,
            "prediction_label": result_label,
        }
        
        # Probability for classification
        if task_type == "classification" and hasattr(model, "predict_proba"):
            proba = model.predict_proba(input_df)[0]
            classes = model.classes_.tolist() if hasattr(model, "classes_") else list(range(len(proba)))
            
            # Map classes to labels if available
            if target_classes:
                class_labels = [target_classes[c] if 0 <= c < len(target_classes) else str(c) for c in classes]
            else:
                class_labels = [str(c) for c in classes]
            
            proba_dist = [{"class": cl, "probability": round(float(p), 4)} 
                         for cl, p in zip(class_labels, proba)]
            response["probabilities"] = proba_dist
            response["confidence"] = round(float(max(proba)), 4)
        
        return response
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")
