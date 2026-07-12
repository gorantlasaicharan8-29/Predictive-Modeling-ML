"""
Model Router - handles feature selection, train-test split, model training, and evaluation.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import pandas as pd
import numpy as np
import time
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

from services import data_service, ml_service

router = APIRouter()


class FeatureSelectionRequest(BaseModel):
    target_column: str
    feature_columns: List[str]


class SplitRequest(BaseModel):
    train_size: float = 0.8
    random_state: int = 42
    shuffle: bool = True


class TrainRequest(BaseModel):
    model_name: str
    params: Optional[dict] = {}


@router.post("/select-features")
def select_features(request: FeatureSelectionRequest):
    """Set target and feature columns, detect task type."""
    df = data_service.get_processed_df()
    if df is None:
        raise HTTPException(status_code=404, detail="No dataset uploaded yet.")
    
    if request.target_column not in df.columns:
        raise HTTPException(status_code=400, detail=f"Target column '{request.target_column}' not found.")
    
    for col in request.feature_columns:
        if col not in df.columns:
            raise HTTPException(status_code=400, detail=f"Feature column '{col}' not found.")
    
    state = data_service.get_state()
    state["target_column"] = request.target_column
    state["feature_columns"] = request.feature_columns
    
    # Detect task type
    task_type = ml_service.detect_task_type(df[request.target_column])
    state["task_type"] = task_type
    
    # Compute correlation with target (numeric only)
    numeric_features = [c for c in request.feature_columns if df[c].dtype in [np.float64, np.float32, np.int64, np.int32]]
    correlations = {}
    if task_type == "regression" and numeric_features:
        for col in numeric_features:
            corr = df[col].corr(df[request.target_column])
            correlations[col] = round(float(corr), 4) if not np.isnan(corr) else 0.0
    
    return {
        "success": True,
        "target_column": request.target_column,
        "feature_columns": request.feature_columns,
        "task_type": task_type,
        "correlations": correlations,
        "available_models": get_available_models(task_type)
    }


@router.post("/split")
def split_dataset(request: SplitRequest):
    """Perform train-test split."""
    state = data_service.get_state()
    df = data_service.get_processed_df()
    
    if df is None:
        raise HTTPException(status_code=404, detail="No dataset uploaded yet.")
    
    target = state.get("target_column")
    features = state.get("feature_columns")
    
    if not target or not features:
        raise HTTPException(status_code=400, detail="Please select target and feature columns first.")
    
    try:
        X = df[features]
        y = df[target]
        
        # Handle non-numeric features by encoding
        X = X.copy()
        for col in X.select_dtypes(exclude=[np.number]).columns:
            le = LabelEncoder()
            X[col] = le.fit_transform(X[col].astype(str))
        
        # Encode target if classification
        task_type = state.get("task_type")
        if task_type == "classification" and y.dtype not in [np.float64, np.float32, np.int64, np.int32]:
            le = LabelEncoder()
            y = pd.Series(le.fit_transform(y.astype(str)), name=target)
            state["label_encoder_classes"][target] = le.classes_.tolist()
        
        test_size = round(1.0 - request.train_size, 2)
        X_train, X_test, y_train, y_test = train_test_split(
            X, y,
            test_size=test_size,
            random_state=request.random_state,
            shuffle=request.shuffle
        )
        
        state["X_train"] = X_train
        state["X_test"] = X_test
        state["y_train"] = y_train
        state["y_test"] = y_test
        state["split_params"] = {
            "train_size": request.train_size,
            "test_size": test_size,
            "random_state": request.random_state,
            "shuffle": request.shuffle
        }
        
        return {
            "success": True,
            "train_samples": int(len(X_train)),
            "test_samples": int(len(X_test)),
            "feature_count": int(X_train.shape[1]),
            "train_size": request.train_size,
            "test_size": test_size,
            "task_type": task_type
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/train")
def train_model(request: TrainRequest):
    """Train the selected model."""
    state = data_service.get_state()
    
    if state.get("X_train") is None:
        raise HTTPException(status_code=400, detail="Please perform train-test split first.")
    
    X_train = state["X_train"]
    y_train = state["y_train"]
    task_type = state.get("task_type")
    
    try:
        model, training_time = ml_service.train_model(
            request.model_name, X_train, y_train, task_type, request.params
        )
        
        # Evaluate immediately
        X_test = state["X_test"]
        y_test = state["y_test"]
        
        if task_type == "regression":
            eval_result = ml_service.evaluate_regression(model, X_test, y_test)
        else:
            eval_result = ml_service.evaluate_classification(model, X_test, y_test)
        
        # Feature importance
        feature_names = list(X_train.columns)
        importance = ml_service.get_feature_importance(model, feature_names)
        
        # Save model
        model_path = ml_service.save_model(model, request.model_name)
        
        # Store in state
        state["trained_models"][request.model_name] = {
            "model": model,
            "training_time": training_time,
            "metrics": eval_result["metrics"],
            "eval_result": eval_result,
            "feature_importance": importance,
            "task_type": task_type,
            "model_path": model_path,
            "train_samples": int(len(X_train)),
            "feature_count": int(len(feature_names)),
        }
        
        return {
            "success": True,
            "model_name": request.model_name,
            "training_time": training_time,
            "task_type": task_type,
            "train_samples": int(len(X_train)),
            "feature_count": int(len(feature_names)),
            "metrics": eval_result["metrics"],
            "feature_importance": importance[:10],
        }
    
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/evaluate/{model_name}")
def evaluate_model(model_name: str):
    """Get full evaluation results for a trained model."""
    state = data_service.get_state()
    trained = state.get("trained_models", {})
    
    if model_name not in trained:
        raise HTTPException(status_code=404, detail=f"Model '{model_name}' not found. Train it first.")
    
    info = trained[model_name]
    return {
        "model_name": model_name,
        "task_type": info["task_type"],
        "training_time": info["training_time"],
        "train_samples": info["train_samples"],
        "feature_count": info["feature_count"],
        "metrics": info["metrics"],
        "eval_result": info["eval_result"],
        "feature_importance": info["feature_importance"],
    }


@router.get("/compare")
def compare_models():
    """Compare all trained models."""
    state = data_service.get_state()
    trained = state.get("trained_models", {})
    
    if not trained:
        raise HTTPException(status_code=404, detail="No models trained yet.")
    
    task_type = state.get("task_type")
    comparison = []
    
    for name, info in trained.items():
        metrics = info.get("metrics", {})
        entry = {
            "model_name": name,
            "task_type": info.get("task_type"),
            "training_time": info.get("training_time"),
            "train_samples": info.get("train_samples"),
            "feature_count": info.get("feature_count"),
            **metrics
        }
        comparison.append(entry)
    
    # Determine best model
    best_model = None
    if task_type == "regression":
        # Best = highest R2
        valid = [m for m in comparison if m.get("R2_Score") is not None]
        if valid:
            best_model = max(valid, key=lambda x: x["R2_Score"])["model_name"]
    else:
        # Best = highest accuracy
        valid = [m for m in comparison if m.get("Accuracy") is not None]
        if valid:
            best_model = max(valid, key=lambda x: x["Accuracy"])["model_name"]
    
    return {
        "comparison": comparison,
        "best_model": best_model,
        "task_type": task_type
    }


@router.get("/available")
def get_models():
    """Return available models based on task type."""
    state = data_service.get_state()
    task_type = state.get("task_type")
    return {"models": get_available_models(task_type), "task_type": task_type}


def get_available_models(task_type: str) -> list:
    if task_type == "regression":
        return ["Linear Regression", "Decision Tree Regressor", "Random Forest Regressor"]
    elif task_type == "classification":
        return ["Decision Tree Classifier", "Random Forest Classifier"]
    return []
