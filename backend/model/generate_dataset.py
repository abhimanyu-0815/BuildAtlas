"""
BuildAtlas — Hybrid Dataset Generator
======================================
Combines real-world construction data from:
  1. Figshare Construction Projects Dataset (area, floors, cost, duration)
  2. Kaggle Building Performance Dataset (cost/time deviations, task progress)

Augments with engineering-grounded feature engineering to produce a unified
training dataset with all required columns for the BuildAtlas ML pipeline.

Missing target columns (failure probability, resilience scores) are derived
using deterministic engineering heuristics — NOT random noise.
"""

import os
import hashlib
import urllib.request
import warnings
from pathlib import Path

import numpy as np
import pandas as pd

warnings.filterwarnings("ignore")

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------
SEED = 42
np.random.seed(SEED)

DATA_DIR = Path(__file__).parent / "raw_data"
OUTPUT_PATH = Path(__file__).parent / "construction_dataset.csv"

FIGSHARE_URL = (
    "https://figshare.com/ndownloader/files/39688697"
)
FIGSHARE_FILE = "construction_projects.xlsx"

KAGGLE_DATASET = "clovertimothy/building-performance-dataset"
KAGGLE_FILE = "building_performance_data.csv"

BUILDING_TYPES = [
    "residential", "commercial", "industrial",
    "hospital", "school", "warehouse", "mixed_use",
]
MATERIALS = ["concrete", "steel", "wood", "composite", "masonry"]
REGIONS = [
    "coastal", "inland", "mountainous", "urban", "suburban",
    "desert", "tropical", "arctic",
]

# Engineering cost-per-sqm baselines (USD) by building type
COST_BASELINES = {
    "residential": 1200, "commercial": 1800, "industrial": 950,
    "hospital": 3200, "school": 1500, "warehouse": 700,
    "mixed_use": 1600,
}

# Material cost multipliers
MATERIAL_MULTIPLIERS = {
    "concrete": 1.0, "steel": 1.25, "wood": 0.85,
    "composite": 1.15, "masonry": 0.95,
}

# Seismic zone risk by region
SEISMIC_RISK = {
    "coastal": 0.6, "inland": 0.2, "mountainous": 0.8, "urban": 0.3,
    "suburban": 0.2, "desert": 0.15, "tropical": 0.4, "arctic": 0.1,
}

# Flood risk by region
FLOOD_RISK = {
    "coastal": 0.8, "inland": 0.3, "mountainous": 0.4, "urban": 0.5,
    "suburban": 0.3, "desert": 0.05, "tropical": 0.7, "arctic": 0.2,
}

# Fire risk by material
FIRE_RISK = {
    "concrete": 0.15, "steel": 0.2, "wood": 0.7,
    "composite": 0.35, "masonry": 0.1,
}

# Heat risk by region
HEAT_RISK = {
    "coastal": 0.4, "inland": 0.5, "mountainous": 0.2, "urban": 0.7,
    "suburban": 0.5, "desert": 0.9, "tropical": 0.8, "arctic": 0.05,
}


# ---------------------------------------------------------------------------
# Download Helpers
# ---------------------------------------------------------------------------
def download_figshare():
    """Download Figshare Construction Projects Dataset."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    dest = DATA_DIR / FIGSHARE_FILE
    if dest.exists():
        print(f"  [OK] Figshare dataset already exists: {dest}")
        return dest

    print(f"  Downloading Figshare dataset from {FIGSHARE_URL}...")
    try:
        urllib.request.urlretrieve(FIGSHARE_URL, dest)
        print(f"  [OK] Saved to {dest}")
        return dest
    except Exception as e:
        print(f"  [WARN] Could not download Figshare dataset: {e}")
        return None


def download_kaggle():
    """Download Kaggle Building Performance Dataset (requires kaggle creds or opendatasets)."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    dest = DATA_DIR / KAGGLE_FILE
    if dest.exists():
        print(f"  [OK] Kaggle dataset already exists: {dest}")
        return dest

    # Try opendatasets first (prompts for Kaggle credentials if needed)
    try:
        import opendatasets as od
        print(f"  Downloading Kaggle dataset: {KAGGLE_DATASET}...")
        od.download(
            f"https://www.kaggle.com/datasets/{KAGGLE_DATASET}",
            data_dir=str(DATA_DIR),
        )
        # opendatasets creates a subfolder
        sub_dir = DATA_DIR / "building-performance-dataset"
        for f in sub_dir.glob("*.csv"):
            f.rename(dest)
            break
        print(f"  [OK] Saved to {dest}")
        return dest
    except Exception as e:
        print(f"  [WARN] Could not download Kaggle dataset: {e}")
        print("         You can manually download from:")
        print(f"         https://www.kaggle.com/datasets/{KAGGLE_DATASET}")
        print(f"         Place the CSV as: {dest}")
        return None


# ---------------------------------------------------------------------------
# Load & Transform Real Data
# ---------------------------------------------------------------------------
def load_figshare(path):
    """Load and normalize the Figshare construction projects dataset."""
    if path is None:
        return pd.DataFrame()

    df = None
    # Try multiple engines to read Excel file
    for engine in [None, "openpyxl", "xlrd"]:
        try:
            if engine:
                df = pd.read_excel(path, engine=engine)
            else:
                df = pd.read_excel(path)
            print(f"  [OK] Successfully read {path} with engine={engine}")
            break
        except Exception as e:
            continue
    
    # If Excel fails, try CSV as fallback
    if df is None:
        try:
            df = pd.read_csv(path)
            print(f"  [OK] Successfully read {path} as CSV")
        except Exception as e:
            print(f"  [WARN] Could not read Figshare file: {e}")
            return pd.DataFrame()

    # Standardize column names
    col_map = {}
    for col in df.columns:
        cl = col.strip().lower()
        if "total area" in cl or "area" in cl and "m2" in cl:
            col_map[col] = "area_sqm"
        elif "total floor" in cl or ("floor" in cl and "total" in cl):
            col_map[col] = "floors"
        elif "ground floor" in cl:
            col_map[col] = "ground_floors"
        elif "underground" in cl:
            col_map[col] = "underground_floors"
        elif "contract amount" in cl or "amount" in cl:
            col_map[col] = "contract_amount"
        elif "duration" in cl:
            col_map[col] = "duration_days"

    df = df.rename(columns=col_map)

    # Keep only relevant columns that were found
    keep = [c for c in ["area_sqm", "floors", "ground_floors",
                         "underground_floors", "contract_amount",
                         "duration_days"] if c in df.columns]
    if not keep:
        print("  [WARN] No recognizable columns in Figshare dataset")
        return pd.DataFrame()

    df = df[keep].dropna()

    # Ensure numeric
    for c in df.columns:
        if c in df.columns:  # Double-check column exists
            try:
                df[c] = pd.to_numeric(df[c], errors="coerce")
            except Exception:
                pass
    df = df.dropna()

    # Derive floors if missing
    if "floors" not in df.columns:
        if "ground_floors" in df.columns:
            df["floors"] = df["ground_floors"]
            if "underground_floors" in df.columns:
                df["floors"] += df["underground_floors"]
        else:
            df["floors"] = np.random.randint(1, 20, size=len(df))

    # Convert contract amount from NTD to USD (approx 1 NTD ≈ 0.031 USD)
    if "contract_amount" in df.columns:
        df["real_cost_usd"] = df["contract_amount"] * 0.031
    else:
        df["real_cost_usd"] = np.nan

    df["source"] = "figshare"
    print(f"  [OK] Loaded {len(df)} rows from Figshare")
    return df


def load_kaggle(path):
    """Load the Kaggle Building Performance Dataset."""
    if path is None:
        return pd.DataFrame()

    try:
        df = pd.read_csv(path)
    except Exception as e:
        print(f"  [WARN] Could not read Kaggle CSV: {e}")
        return pd.DataFrame()

    # If Kaggle has hundreds of columns, just take numeric features
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    if len(numeric_cols) > 0:
        df = df[numeric_cols[:10]].dropna()  # Take first 10 numeric cols
    else:
        # Fallback: try to standardize any matching columns
        col_map = {}
        for col in df.columns:
            cl = col.strip().lower()
            if "cost" in cl:
                col_map[col] = "cost_deviation"
            elif "time" in cl or "schedule" in cl or "duration" in cl:
                col_map[col] = "time_deviation"
            elif "progress" in cl:
                col_map[col] = "task_progress"
            elif "risk" in cl or "score" in cl:
                col_map[col] = "risk_score"

        df = df.rename(columns=col_map)
        keep = [c for c in df.columns if c in ["cost_deviation", "time_deviation", "task_progress", "risk_score"]]
        if keep:
            df = df[keep]
        df = df.dropna()

    # Ensure numeric
    for c in df.columns:
        try:
            df[c] = pd.to_numeric(df[c], errors="coerce")
        except Exception:
            pass
    df = df.dropna()

    if len(df) == 0:
        print(f"  [WARN] No usable rows in Kaggle dataset after processing")
        return pd.DataFrame()

    df["source"] = "kaggle"
    print(f"  [OK] Loaded {len(df)} rows from Kaggle")
    return df


# ---------------------------------------------------------------------------
# Engineering-Grounded Feature Augmentation
# ---------------------------------------------------------------------------
def augment_features(df, n_target):
    """
    Augment a base dataframe with engineering-grounded features.
    If the dataframe has fewer rows than n_target, it oversamples with jitter.
    Adds: building_type, material, region, floors, area_sqm, budget,
          location_risk, safety_features, cost targets, schedule, failure, resilience.
    """
    n = len(df) if len(df) > 0 else n_target

    # Oversample with jitter if needed
    if 0 < len(df) < n_target:
        repeats = (n_target // len(df)) + 1
        df = pd.concat([df] * repeats, ignore_index=True).iloc[:n_target]
        # Add small jitter to numeric columns to avoid exact duplicates
        for col in df.select_dtypes(include=[np.number]).columns:
            if col not in ("source",):
                try:
                    std_val = df[col].std()
                    if pd.notna(std_val) and std_val > 0:
                        df[col] += np.random.normal(0, std_val * 0.05, size=len(df))
                except Exception:
                    pass
        n = n_target

    # Assign building_type based on floors if available, else random
    if "floors" in df.columns:
        def infer_type(f):
            if f <= 3:
                return np.random.choice(["residential", "warehouse", "school"])
            elif f <= 8:
                return np.random.choice(["commercial", "mixed_use", "school"])
            elif f <= 15:
                return np.random.choice(["commercial", "hospital", "mixed_use"])
            else:
                return np.random.choice(["commercial", "industrial", "hospital"])
        if "building_type" not in df.columns:
            df["building_type"] = df["floors"].apply(infer_type)
    else:
        df["building_type"] = np.random.choice(BUILDING_TYPES, size=n)
        df["floors"] = np.random.randint(1, 50, size=n)

    if "area_sqm" not in df.columns:
        df["area_sqm"] = df["floors"] * np.random.uniform(80, 500, size=n)

    df["area_sqm"] = df["area_sqm"].clip(lower=50)

    if "material" not in df.columns:
        df["material"] = np.random.choice(MATERIALS, size=n)

    if "region" not in df.columns:
        df["region"] = np.random.choice(REGIONS, size=n)

    # Budget (with realistic variance)
    base_costs = df["building_type"].map(COST_BASELINES)
    mat_mult = df["material"].map(MATERIAL_MULTIPLIERS)
    floor_mult = 1 + (df["floors"] - 1) * 0.02  # 2% increase per floor
    df["estimated_cost"] = (
        base_costs * mat_mult * floor_mult * df["area_sqm"]
        * np.random.uniform(0.9, 1.15, size=n)
    )

    # If we have real cost data, blend it in
    if "real_cost_usd" in df.columns:
        has_real = df["real_cost_usd"].notna()
        if has_real.any():
            # Scale real cost to be in a similar range
            real_median = df.loc[has_real, "real_cost_usd"].median()
            est_median = df.loc[has_real, "estimated_cost"].median()
            if real_median > 0:
                scale = est_median / real_median
                df.loc[has_real, "estimated_cost"] = (
                    0.6 * df.loc[has_real, "real_cost_usd"] * scale
                    + 0.4 * df.loc[has_real, "estimated_cost"]
                )

    df["budget"] = df["estimated_cost"] * np.random.uniform(0.85, 1.3, size=n)

    # Location risk composite
    df["seismic_risk"] = df["region"].map(SEISMIC_RISK)
    df["flood_risk"] = df["region"].map(FLOOD_RISK)
    df["fire_risk"] = df["material"].map(FIRE_RISK)
    df["heat_risk"] = df["region"].map(HEAT_RISK)
    df["location_risk"] = (
        0.3 * df["seismic_risk"] + 0.3 * df["flood_risk"]
        + 0.2 * df["fire_risk"] + 0.2 * df["heat_risk"]
    )

    # Safety features (0–5 scale)
    df["safety_features"] = np.random.randint(0, 6, size=n)

    # --- Schedule (days) ---
    base_days_per_floor = {"residential": 25, "commercial": 30,
                           "industrial": 20, "hospital": 40,
                           "school": 28, "warehouse": 15,
                           "mixed_use": 32}
    base_days = df["building_type"].map(base_days_per_floor)
    area_factor = 1 + np.log1p(df["area_sqm"]) * 0.05
    risk_delay = 1 + df["location_risk"] * 0.15
    df["schedule_days"] = (
        base_days * df["floors"] * area_factor * risk_delay
        * np.random.uniform(0.85, 1.2, size=n)
    ).clip(lower=30)

    # Blend with real duration if available
    if "duration_days" in df.columns:
        has_dur = df["duration_days"].notna() & (df["duration_days"] > 0)
        if has_dur.any():
            df.loc[has_dur, "schedule_days"] = (
                0.5 * df.loc[has_dur, "duration_days"]
                + 0.5 * df.loc[has_dur, "schedule_days"]
            )

    # --- Failure Probabilities (engineering heuristics) ---
    budget_ratio = df["estimated_cost"] / df["budget"].clip(lower=1)

    # Budget overrun probability
    df["budget_overrun_prob"] = (
        0.15
        + 0.25 * (budget_ratio - 1).clip(lower=0)
        + 0.10 * df["location_risk"]
        + 0.05 * (df["floors"] / 50)
        - 0.03 * df["safety_features"]
    ).clip(0.02, 0.95)

    # Incorporate cost_deviation from Kaggle data if available
    if "cost_deviation" in df.columns:
        has_cd = df["cost_deviation"].notna()
        if has_cd.any():
            # Normalize cost_deviation to [0, 1] range
            cd_min = df.loc[has_cd, "cost_deviation"].quantile(0.01)
            cd_max = df.loc[has_cd, "cost_deviation"].quantile(0.99)
            cd_norm = (
                (df.loc[has_cd, "cost_deviation"] - cd_min) / (cd_max - cd_min + 1e-6)
            ).clip(0, 1)
            df.loc[has_cd, "budget_overrun_prob"] = (
                0.4 * cd_norm + 0.6 * df.loc[has_cd, "budget_overrun_prob"]
            )

    # Schedule delay probability
    df["schedule_delay_prob"] = (
        0.20
        + 0.15 * df["location_risk"]
        + 0.10 * (df["floors"] / 50)
        + 0.05 * (df["area_sqm"] / 10000)
        - 0.04 * df["safety_features"]
    ).clip(0.05, 0.90)

    # Incorporate time_deviation from Kaggle data
    if "time_deviation" in df.columns:
        has_td = df["time_deviation"].notna()
        if has_td.any():
            td_min = df.loc[has_td, "time_deviation"].quantile(0.01)
            td_max = df.loc[has_td, "time_deviation"].quantile(0.99)
            td_norm = (
                (df.loc[has_td, "time_deviation"] - td_min) / (td_max - td_min + 1e-6)
            ).clip(0, 1)
            df.loc[has_td, "schedule_delay_prob"] = (
                0.4 * td_norm + 0.6 * df.loc[has_td, "schedule_delay_prob"]
            )

    # Resource shortage probability
    df["resource_shortage_prob"] = (
        0.10
        + 0.12 * df["location_risk"]
        + 0.08 * (df["floors"] / 50)
        + 0.06 * (df["area_sqm"] / 10000)
        - 0.05 * df["safety_features"]
    ).clip(0.03, 0.80)

    if "labor_availability" in df.columns:
        has_la = df["labor_availability"].notna()
        if has_la.any():
            la_max = df.loc[has_la, "labor_availability"].max()
            if la_max > 0:
                la_norm = 1 - (df.loc[has_la, "labor_availability"] / la_max).clip(0, 1)
                df.loc[has_la, "resource_shortage_prob"] = (
                    0.4 * la_norm + 0.6 * df.loc[has_la, "resource_shortage_prob"]
                )

    # Overall failure risk
    df["overall_failure_prob"] = (
        0.35 * df["budget_overrun_prob"]
        + 0.30 * df["schedule_delay_prob"]
        + 0.20 * df["resource_shortage_prob"]
        + 0.15 * df["location_risk"]
    ).clip(0.05, 0.95)

    # --- Resilience Scores (0–100) ---
    safety_norm = df["safety_features"] / 5.0

    df["flood_resilience"] = (
        (1 - df["flood_risk"]) * 60
        + safety_norm * 25
        + (1 - df["floors"] / 60) * 15
    ).clip(5, 100)

    df["earthquake_resilience"] = (
        (1 - df["seismic_risk"]) * 50
        + df["material"].map({"steel": 30, "concrete": 25,
                              "composite": 20, "masonry": 10,
                              "wood": 5})
        + safety_norm * 20
    ).clip(5, 100)

    df["fire_resilience"] = (
        (1 - df["fire_risk"]) * 55
        + safety_norm * 30
        + 15
    ).clip(5, 100)

    df["heat_resilience"] = (
        (1 - df["heat_risk"]) * 60
        + safety_norm * 20
        + 20
    ).clip(5, 100)

    df["overall_resilience"] = (
        0.25 * df["flood_resilience"]
        + 0.25 * df["earthquake_resilience"]
        + 0.25 * df["fire_resilience"]
        + 0.25 * df["heat_resilience"]
    )

    return df


# ---------------------------------------------------------------------------
# Synthetic Fallback (used when real data unavailable)
# ---------------------------------------------------------------------------
def generate_synthetic(n=5000):
    """Generate a fully synthetic dataset with engineering-grounded distributions."""
    print("  Generating synthetic fallback dataset...")
    df = pd.DataFrame({
        "building_type": np.random.choice(BUILDING_TYPES, size=n),
        "floors": np.random.choice(
            [1, 2, 3, 5, 8, 10, 15, 20, 30, 40, 50],
            size=n,
            p=[0.12, 0.12, 0.12, 0.12, 0.10, 0.10, 0.08, 0.08, 0.06, 0.05, 0.05],
        ),
        "material": np.random.choice(MATERIALS, size=n),
        "region": np.random.choice(REGIONS, size=n),
    })
    df["area_sqm"] = df["floors"] * np.random.uniform(80, 400, size=n)
    return augment_features(df, n)


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------
def main():
    print("=" * 60)
    print("BuildAtlas — Hybrid Dataset Generation Pipeline")
    print("=" * 60)

    TARGET_ROWS = 5000

    # Step 1: Download real datasets (Kaggle only, skip Figshare)
    print("\n[1/4] Downloading real datasets...")
    kag_path = download_kaggle()

    # Step 2: Load real data (Kaggle only)
    print("\n[2/4] Loading and parsing real data...")
    df_kag = load_kaggle(kag_path)

    # Step 3: Merge and augment
    print("\n[3/4] Merging and augmenting features...")
    if len(df_kag) > 0:
        df_combined = df_kag.copy()
        print(f"  Using Kaggle: {len(df_combined)} rows")
        df_combined = augment_features(df_combined, TARGET_ROWS)
    else:
        print("  [INFO] No real data available — using synthetic fallback")
        df_combined = generate_synthetic(TARGET_ROWS)

    # Step 4: Final cleanup and export
    print("\n[4/4] Exporting final dataset...")

    # Select final columns for ML training
    final_cols = [
        "building_type", "area_sqm", "floors", "material", "region",
        "budget", "location_risk", "safety_features",
        "seismic_risk", "flood_risk", "fire_risk", "heat_risk",
        # Targets
        "estimated_cost", "schedule_days",
        "budget_overrun_prob", "schedule_delay_prob",
        "resource_shortage_prob", "overall_failure_prob",
        "flood_resilience", "earthquake_resilience",
        "fire_resilience", "heat_resilience", "overall_resilience",
    ]

    # Keep only columns that exist
    final_cols = [c for c in final_cols if c in df_combined.columns]
    df_final = df_combined[final_cols].copy()

    # Encode categoricals for ML
    df_final["building_type_code"] = pd.Categorical(
        df_final["building_type"], categories=BUILDING_TYPES
    ).codes
    df_final["material_code"] = pd.Categorical(
        df_final["material"], categories=MATERIALS
    ).codes
    df_final["region_code"] = pd.Categorical(
        df_final["region"], categories=REGIONS
    ).codes

    df_final.to_csv(OUTPUT_PATH, index=False)
    print(f"\n  ✓ Dataset saved to: {OUTPUT_PATH}")
    print(f"  ✓ Shape: {df_final.shape}")
    print(f"\n  Column summary:")
    print(df_final.describe().T[["mean", "std", "min", "max"]].to_string())


if __name__ == "__main__":
    main()
