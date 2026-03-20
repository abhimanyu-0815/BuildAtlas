"""
BuildAtlas — ML Model Training Pipeline
========================================
Loads the hybrid dataset produced by generate_dataset.py,
trains a multi-output regression ensemble, and serializes
the model to construction_model.pkl.

Model Architecture:
  - Separate GradientBoostingRegressor for each target
  - Wrapped in a dictionary for multi-output inference
  - Features: building_type_code, area_sqm, floors, material_code,
              region_code, budget, location_risk, safety_features,
              seismic_risk, flood_risk, fire_risk, heat_risk

Targets:
  - estimated_cost, schedule_days
  - budget_overrun_prob, schedule_delay_prob,
    resource_shortage_prob, overall_failure_prob
  - flood_resilience, earthquake_resilience,
    fire_resilience, heat_resilience, overall_resilience
"""

import os
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import joblib
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.preprocessing import StandardScaler

SEED = 42
np.random.seed(SEED)

MODEL_DIR = Path(__file__).parent
DATASET_PATH = MODEL_DIR / "construction_dataset.csv"
MODEL_PATH = MODEL_DIR / "construction_model.pkl"

# Feature columns used for inference
FEATURE_COLS = [
    "building_type_code", "area_sqm", "floors", "material_code",
    "region_code", "budget", "location_risk", "safety_features",
    "seismic_risk", "flood_risk", "fire_risk", "heat_risk",
]

# Target columns the model predicts
TARGET_COLS = [
    "estimated_cost", "schedule_days",
    "budget_overrun_prob", "schedule_delay_prob",
    "resource_shortage_prob", "overall_failure_prob",
    "flood_resilience", "earthquake_resilience",
    "fire_resilience", "heat_resilience", "overall_resilience",
]


def load_data():
    """Load and validate the training dataset."""
    if not DATASET_PATH.exists():
        print(f"[ERROR] Dataset not found at {DATASET_PATH}")
        print("        Run generate_dataset.py first.")
        sys.exit(1)

    df = pd.read_csv(DATASET_PATH)
    print(f"[OK] Loaded dataset: {df.shape[0]} rows, {df.shape[1]} columns")

    # Validate required columns
    missing_features = [c for c in FEATURE_COLS if c not in df.columns]
    missing_targets = [c for c in TARGET_COLS if c not in df.columns]

    if missing_features:
        print(f"[ERROR] Missing feature columns: {missing_features}")
        sys.exit(1)
    if missing_targets:
        print(f"[WARN] Missing target columns: {missing_targets}")
        # Remove missing targets from training
        for c in missing_targets:
            TARGET_COLS.remove(c)

    return df


def train_models(df):
    """Train individual GBR models for each target."""
    X = df[FEATURE_COLS].values
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    X_train, X_test, indices_train, indices_test = train_test_split(
        X_scaled, np.arange(len(df)), test_size=0.2, random_state=SEED
    )

    models = {}
    metrics = {}

    print(f"\nTraining {len(TARGET_COLS)} target models...")
    print("-" * 60)

    for target in TARGET_COLS:
        y = df[target].values
        y_train = y[indices_train]
        y_test = y[indices_test]

        # Configure GBR per target type
        if target in ("estimated_cost", "schedule_days"):
            # Regression targets — more trees, deeper
            gbr = GradientBoostingRegressor(
                n_estimators=200, max_depth=6, learning_rate=0.1,
                min_samples_split=10, min_samples_leaf=5,
                subsample=0.8, random_state=SEED,
            )
        elif "prob" in target:
            # Probability targets — constrained outputs
            gbr = GradientBoostingRegressor(
                n_estimators=150, max_depth=5, learning_rate=0.08,
                min_samples_split=8, min_samples_leaf=4,
                subsample=0.8, random_state=SEED,
            )
        else:
            # Resilience scores
            gbr = GradientBoostingRegressor(
                n_estimators=150, max_depth=5, learning_rate=0.1,
                min_samples_split=8, min_samples_leaf=4,
                subsample=0.8, random_state=SEED,
            )

        gbr.fit(X_train, y_train)
        y_pred = gbr.predict(X_test)

        mae = mean_absolute_error(y_test, y_pred)
        r2 = r2_score(y_test, y_pred)
        models[target] = gbr
        metrics[target] = {"mae": mae, "r2": r2}

        print(f"  {target:30s}  MAE={mae:12.4f}  R²={r2:.4f}")

    print("-" * 60)

    return models, scaler, metrics


def save_model(models, scaler, feature_cols, target_cols):
    """Serialize the model ensemble to disk."""
    artifact = {
        "models": models,
        "scaler": scaler,
        "feature_cols": feature_cols,
        "target_cols": target_cols,
        "version": "1.0.0",
    }
    joblib.dump(artifact, MODEL_PATH)
    size_mb = MODEL_PATH.stat().st_size / (1024 * 1024)
    print(f"\n[OK] Model saved to: {MODEL_PATH} ({size_mb:.2f} MB)")


def main():
    print("=" * 60)
    print("BuildAtlas — ML Model Training Pipeline")
    print("=" * 60)

    # Step 1: Load data
    print("\n[1/3] Loading dataset...")
    df = load_data()

    # Step 2: Train
    print("\n[2/3] Training models...")
    models, scaler, metrics = train_models(df)

    # Step 3: Save
    print("\n[3/3] Saving model artifact...")
    save_model(models, scaler, FEATURE_COLS, TARGET_COLS)

    # Summary
    print("\n" + "=" * 60)
    print("Training Summary")
    print("=" * 60)
    avg_r2 = np.mean([m["r2"] for m in metrics.values()])
    print(f"  Average R² across all targets: {avg_r2:.4f}")
    print(f"  Number of models: {len(models)}")
    print(f"  Features used: {len(FEATURE_COLS)}")
    print(f"  Model file: {MODEL_PATH}")
    print("=" * 60)


if __name__ == "__main__":
    main()
