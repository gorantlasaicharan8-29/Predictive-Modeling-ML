"""
Data Service - handles dataset storage and retrieval for the current session.
Uses an in-memory store keyed by a session concept (single-user for this implementation).
"""
import pandas as pd
import numpy as np
import json

# Global in-memory state
_state = {
    "raw_df": None,
    "processed_df": None,
    "filename": None,
    "target_column": None,
    "feature_columns": [],
    "X_train": None,
    "X_test": None,
    "y_train": None,
    "y_test": None,
    "task_type": None,  # 'regression' or 'classification'
    "trained_models": {},  # {model_name: {model, metrics, training_time}}
    "preprocessing_log": [],
    "split_params": {},
    "label_encoder_classes": {},  # for inverse transform on predictions
}


def get_state():
    return _state


def set_raw_df(df: pd.DataFrame, filename: str):
    _state["raw_df"] = df
    _state["processed_df"] = df.copy()
    _state["filename"] = filename
    _state["target_column"] = None
    _state["feature_columns"] = []
    _state["X_train"] = None
    _state["X_test"] = None
    _state["y_train"] = None
    _state["y_test"] = None
    _state["task_type"] = None
    _state["trained_models"] = {}
    _state["preprocessing_log"] = []
    _state["split_params"] = {}
    _state["label_encoder_classes"] = {}


def get_raw_df() -> pd.DataFrame:
    return _state["raw_df"]


def get_processed_df() -> pd.DataFrame:
    return _state["processed_df"]


def set_processed_df(df: pd.DataFrame):
    _state["processed_df"] = df


def get_dataset_info(df: pd.DataFrame) -> dict:
    """Return comprehensive dataset information."""
    missing_per_col = df.isnull().sum().to_dict()
    missing_per_col = {k: int(v) for k, v in missing_per_col.items()}

    dtypes = {col: str(dtype) for col, dtype in df.dtypes.items()}
    
    # Memory usage in KB
    memory_kb = round(df.memory_usage(deep=True).sum() / 1024, 2)

    # Duplicates
    num_duplicates = int(df.duplicated().sum())

    # Numeric summary stats
    numeric_df = df.select_dtypes(include=[np.number])
    if not numeric_df.empty:
        summary = numeric_df.describe().round(4).to_dict()
    else:
        summary = {}

    return {
        "filename": _state["filename"],
        "shape": {"rows": int(df.shape[0]), "columns": int(df.shape[1])},
        "columns": list(df.columns),
        "dtypes": dtypes,
        "missing_values": missing_per_col,
        "total_missing": int(df.isnull().sum().sum()),
        "duplicates": num_duplicates,
        "memory_kb": memory_kb,
        "summary_stats": summary,
    }


def df_to_records(df: pd.DataFrame, n: int = 10) -> list:
    """Convert first n rows of dataframe to JSON-serializable records."""
    return json.loads(df.head(n).to_json(orient="records"))
