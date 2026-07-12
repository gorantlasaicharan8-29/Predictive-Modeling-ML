"""
ML Service - handles model training, evaluation, and prediction.
Compatible with Python 3.13 + NumPy 2.x and scikit-learn 1.4+.
"""
import time
import numpy as np
import pandas as pd
import joblib
import os
from sklearn.preprocessing import LabelEncoder

# Regression models
from sklearn.linear_model import LinearRegression
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor

# Classification models
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier

# Metrics
from sklearn.metrics import (
    mean_absolute_error, mean_squared_error, r2_score,
    accuracy_score, precision_score, recall_score, f1_score,
    confusion_matrix, roc_curve, auc, classification_report
)

MODELS_DIR = "models"


def _is_numeric_dtype(series: pd.Series) -> bool:
    """Robust numeric dtype check compatible with NumPy 1.x and 2.x."""
    return pd.api.types.is_numeric_dtype(series)


def _is_integer_dtype(series: pd.Series) -> bool:
    """Robust integer dtype check compatible with NumPy 1.x and 2.x."""
    return pd.api.types.is_integer_dtype(series)


def detect_task_type(series: pd.Series) -> str:
    """Detect whether target is for regression or classification.
    
    Logic:
    - Object / string → classification
    - Integer with <= 20 unique values → classification  
    - Float with <= 10 unique values → classification (encoded labels)
    - Otherwise → regression
    """
    if not _is_numeric_dtype(series):
        return "classification"
    
    n_unique = series.nunique()
    
    if _is_integer_dtype(series) and n_unique <= 20:
        return "classification"
    
    if not _is_integer_dtype(series) and n_unique <= 10:
        return "classification"
    
    return "regression"


def get_model(model_name: str, task_type: str, params: dict = None):
    """Return a sklearn model instance."""
    params = params or {}
    models = {
        "regression": {
            "Linear Regression": LinearRegression(),
            "Decision Tree Regressor": DecisionTreeRegressor(
                max_depth=params.get("max_depth", 5),
                random_state=params.get("random_state", 42)
            ),
            "Random Forest Regressor": RandomForestRegressor(
                n_estimators=params.get("n_estimators", 100),
                max_depth=params.get("max_depth", 5),
                random_state=params.get("random_state", 42),
                n_jobs=-1
            ),
        },
        "classification": {
            "Decision Tree Classifier": DecisionTreeClassifier(
                max_depth=params.get("max_depth", 5),
                random_state=params.get("random_state", 42)
            ),
            "Random Forest Classifier": RandomForestClassifier(
                n_estimators=params.get("n_estimators", 100),
                max_depth=params.get("max_depth", 5),
                random_state=params.get("random_state", 42),
                n_jobs=-1
            ),
        }
    }
    return models.get(task_type, {}).get(model_name)


def train_model(model_name: str, X_train, y_train, task_type: str, params: dict = None):
    """Train a model and return it with training time."""
    model = get_model(model_name, task_type, params)
    if model is None:
        raise ValueError(f"Unknown model: '{model_name}' for task type: '{task_type}'")
    
    start = time.time()
    model.fit(X_train, y_train)
    training_time = round(time.time() - start, 4)
    
    return model, training_time


def _to_python_list(arr) -> list:
    """Safely convert numpy arrays or pandas series to Python lists."""
    if hasattr(arr, 'tolist'):
        return arr.tolist()
    return list(arr)


def evaluate_regression(model, X_test, y_test) -> dict:
    """Evaluate regression model and return metrics + chart data."""
    y_pred = model.predict(X_test)
    
    mae  = round(float(mean_absolute_error(y_test, y_pred)), 4)
    mse  = round(float(mean_squared_error(y_test, y_pred)), 4)
    rmse = round(float(np.sqrt(mse)), 4)
    r2   = round(float(r2_score(y_test, y_pred)), 4)
    
    # Cap list size for large test sets to avoid huge JSON payloads
    y_actual = _to_python_list(y_test)
    y_predicted = _to_python_list(y_pred)
    MAX_POINTS = 500
    if len(y_actual) > MAX_POINTS:
        indices = np.linspace(0, len(y_actual) - 1, MAX_POINTS, dtype=int)
        y_actual    = [y_actual[i]    for i in indices]
        y_predicted = [y_predicted[i] for i in indices]
    
    actual_vs_pred = {"actual": y_actual, "predicted": y_predicted}
    residuals = [round(float(a - p), 4) for a, p in zip(y_actual, y_predicted)]
    
    return {
        "metrics": {"MAE": mae, "MSE": mse, "RMSE": rmse, "R2_Score": r2},
        "actual_vs_predicted": actual_vs_pred,
        "residuals": residuals
    }


def evaluate_classification(model, X_test, y_test, classes=None) -> dict:
    """Evaluate classification model and return metrics + chart data."""
    y_pred = model.predict(X_test)
    
    unique_classes = sorted(set(_to_python_list(y_test)))
    n_classes = len(unique_classes)
    
    accuracy  = round(float(accuracy_score(y_test, y_pred)), 4)
    avg_mode  = "binary" if n_classes == 2 else "weighted"
    precision = round(float(precision_score(y_test, y_pred, average=avg_mode, zero_division=0)), 4)
    recall    = round(float(recall_score(y_test, y_pred, average=avg_mode, zero_division=0)), 4)
    f1        = round(float(f1_score(y_test, y_pred, average=avg_mode, zero_division=0)), 4)
    
    cm = confusion_matrix(y_test, y_pred).tolist()
    
    # ROC curve (binary classification only)
    roc_data  = None
    auc_score = None
    if n_classes == 2 and hasattr(model, "predict_proba"):
        try:
            y_prob = model.predict_proba(X_test)[:, 1]
            fpr, tpr, _ = roc_curve(y_test, y_prob)
            auc_score = round(float(auc(fpr, tpr)), 4)
            # Subsample for smaller JSON
            step = max(1, len(fpr) // 200)
            roc_data = {
                "fpr": [round(float(v), 4) for v in fpr[::step]],
                "tpr": [round(float(v), 4) for v in tpr[::step]]
            }
        except Exception:
            pass  # Non-critical — skip ROC if it fails
    
    report = classification_report(y_test, y_pred, output_dict=True, zero_division=0)
    # Convert report keys to strings for JSON serialization
    report_clean = {str(k): v for k, v in report.items()}
    
    return {
        "metrics": {
            "Accuracy":  accuracy,
            "Precision": precision,
            "Recall":    recall,
            "F1_Score":  f1,
            "AUC_Score": auc_score
        },
        "confusion_matrix": cm,
        "roc_curve": roc_data,
        "classification_report": report_clean,
        "classes": [str(c) for c in unique_classes]
    }


def get_feature_importance(model, feature_names: list) -> list:
    """Get feature importances from tree-based or linear models."""
    if hasattr(model, "feature_importances_"):
        importances = model.feature_importances_
        result = [
            {"feature": f, "importance": round(float(imp), 4)}
            for f, imp in zip(feature_names, importances)
        ]
        return sorted(result, key=lambda x: x["importance"], reverse=True)
    
    elif hasattr(model, "coef_"):
        coefs = np.abs(np.array(model.coef_)).flatten()
        result = [
            {"feature": f, "importance": round(float(c), 4)}
            for f, c in zip(feature_names, coefs)
        ]
        return sorted(result, key=lambda x: x["importance"], reverse=True)
    
    return []


def save_model(model, model_name: str) -> str:
    """Save model to disk and return path."""
    os.makedirs(MODELS_DIR, exist_ok=True)
    safe_name = model_name.replace(" ", "_").lower()
    path = os.path.join(MODELS_DIR, f"{safe_name}.joblib")
    joblib.dump(model, path)
    return path


def load_model(model_name: str):
    """Load a saved model from disk."""
    safe_name = model_name.replace(" ", "_").lower()
    path = os.path.join(MODELS_DIR, f"{safe_name}.joblib")
    if os.path.exists(path):
        return joblib.load(path)
    return None
