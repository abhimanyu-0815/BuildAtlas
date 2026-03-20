"""
BuildAtlas — FastAPI Backend Server
====================================
Production-grade API serving ML predictions, heuristic computations,
blueprint generation, scenario simulation, and chat proxy.

Endpoints:
  POST /api/estimate-cost       → Cost estimation with itemized breakdown
  POST /api/generate-schedule   → Schedule phases and timeline
  POST /api/predict-failure     → Failure probabilities (budget, schedule, resource, overall)
  POST /api/resilience-score    → Disaster resilience scores per category + overall
  POST /api/generate-blueprint  → Conceptual SVG floor plan
  POST /api/simulate-scenario   → What-if scenario comparison
  POST /api/chat                → Groq LLM proxy for copilot chat
  GET  /api/health              → Health check
"""

import os
import math
import hashlib
from pathlib import Path
from typing import Optional

import numpy as np
import joblib
import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()

# ---------------------------------------------------------------------------
# App Initialization
# ---------------------------------------------------------------------------
app = FastAPI(
    title="BuildAtlas API",
    description="Smart Construction Intelligence Platform — Backend API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Model Loading
# ---------------------------------------------------------------------------
MODEL_PATH = Path(__file__).parent / "model" / "construction_model.pkl"
model_artifact = None
USD_TO_INR = 83  # Exchange rate for currency conversion

BUILDING_TYPES = [
    "residential", "commercial", "industrial",
    "hospital", "school", "warehouse", "mixed_use",
]
MATERIALS = ["concrete", "steel", "wood", "composite", "masonry"]
REGIONS = [
    "coastal", "inland", "mountainous", "urban", "suburban",
    "desert", "tropical", "arctic",
]

SEISMIC_RISK = {
    "coastal": 0.6, "inland": 0.2, "mountainous": 0.8, "urban": 0.3,
    "suburban": 0.2, "desert": 0.15, "tropical": 0.4, "arctic": 0.1,
}
FLOOD_RISK = {
    "coastal": 0.8, "inland": 0.3, "mountainous": 0.4, "urban": 0.5,
    "suburban": 0.3, "desert": 0.05, "tropical": 0.7, "arctic": 0.2,
}
FIRE_RISK = {
    "concrete": 0.15, "steel": 0.2, "wood": 0.7,
    "composite": 0.35, "masonry": 0.1,
}
HEAT_RISK = {
    "coastal": 0.4, "inland": 0.5, "mountainous": 0.2, "urban": 0.7,
    "suburban": 0.5, "desert": 0.9, "tropical": 0.8, "arctic": 0.05,
}


@app.on_event("startup")
async def load_model():
    """Load the trained ML model on startup."""
    global model_artifact
    if MODEL_PATH.exists():
        try:
            model_artifact = joblib.load(MODEL_PATH)
            print(f"[OK] Model loaded from {MODEL_PATH}")
            print(f"     Version: {model_artifact.get('version', 'unknown')}")
            print(f"     Targets: {model_artifact.get('target_cols', [])}")
        except Exception as e:
            print(f"[WARN] Error loading model: {str(e)}")
            print("       Falling back to heuristic-only mode.")
            model_artifact = None
    else:
        print(f"[WARN] Model not found at {MODEL_PATH}")
        print("       Falling back to heuristic-only mode.")


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def encode_features(building_type: str, area_sqm: float, floors: int,
                    material: str, region: str, budget: float,
                    safety_features: int = 3) -> np.ndarray:
    """Encode project parameters into the feature vector expected by the model."""
    bt_code = BUILDING_TYPES.index(building_type) if building_type in BUILDING_TYPES else 0
    mat_code = MATERIALS.index(material) if material in MATERIALS else 0
    reg_code = REGIONS.index(region) if region in REGIONS else 0

    seismic = SEISMIC_RISK.get(region, 0.3)
    flood = FLOOD_RISK.get(region, 0.3)
    fire = FIRE_RISK.get(material, 0.2)
    heat = HEAT_RISK.get(region, 0.4)
    location_risk = 0.3 * seismic + 0.3 * flood + 0.2 * fire + 0.2 * heat

    features = np.array([[
        bt_code, area_sqm, floors, mat_code, reg_code,
        budget, location_risk, safety_features,
        seismic, flood, fire, heat,
    ]])
    return features


def predict_targets(features: np.ndarray) -> dict:
    """Run ML inference or fallback to heuristics."""
    if model_artifact is not None:
        scaler = model_artifact["scaler"]
        models = model_artifact["models"]
        target_cols = model_artifact["target_cols"]
        X_scaled = scaler.transform(features)
        results = {}
        for target in target_cols:
            if target in models:
                results[target] = float(models[target].predict(X_scaled)[0])
        return results
    else:
        return heuristic_predict(features)


def heuristic_predict(features: np.ndarray) -> dict:
    """Fallback heuristic predictions when ML model unavailable."""
    f = features[0]
    area = f[1]
    floors = f[2]
    budget = f[5]
    loc_risk = f[6]
    safety = f[7]

    cost_baselines = [1200, 1800, 950, 3200, 1500, 700, 1600]
    mat_mult = [1.0, 1.25, 0.85, 1.15, 0.95]

    bt = int(f[0])
    mt = int(f[3])
    base_cost = cost_baselines[bt] * mat_mult[mt]
    est_cost = base_cost * area * (1 + (floors - 1) * 0.02)

    days_per_floor = [25, 30, 20, 40, 28, 15, 32]
    sched = days_per_floor[bt] * floors * (1 + math.log1p(area) * 0.05) * (1 + loc_risk * 0.15)

    budget_ratio = est_cost / max(budget, 1)
    bop = min(0.95, max(0.02, 0.15 + 0.25 * max(0, budget_ratio - 1) + 0.1 * loc_risk - 0.03 * safety))
    sdp = min(0.90, max(0.05, 0.20 + 0.15 * loc_risk + 0.10 * (floors / 50) - 0.04 * safety))
    rsp = min(0.80, max(0.03, 0.10 + 0.12 * loc_risk + 0.08 * (floors / 50) - 0.05 * safety))
    ofp = 0.35 * bop + 0.30 * sdp + 0.20 * rsp + 0.15 * loc_risk

    sn = safety / 5.0
    fl_res = min(100, max(5, (1 - f[9]) * 60 + sn * 25 + (1 - floors / 60) * 15))
    eq_res = min(100, max(5, (1 - f[8]) * 50 + [30, 25, 5, 20, 10][mt] + sn * 20))
    fi_res = min(100, max(5, (1 - f[10]) * 55 + sn * 30 + 15))
    ht_res = min(100, max(5, (1 - f[11]) * 60 + sn * 20 + 20))

    return {
        "estimated_cost": est_cost,
        "schedule_days": sched,
        "budget_overrun_prob": bop,
        "schedule_delay_prob": sdp,
        "resource_shortage_prob": rsp,
        "overall_failure_prob": ofp,
        "flood_resilience": fl_res,
        "earthquake_resilience": eq_res,
        "fire_resilience": fi_res,
        "heat_resilience": ht_res,
        "overall_resilience": 0.25 * (fl_res + eq_res + fi_res + ht_res),
    }


# ---------------------------------------------------------------------------
# Pydantic Schemas
# ---------------------------------------------------------------------------
class ProjectInput(BaseModel):
    building_type: str = Field(..., description="One of: residential, commercial, industrial, hospital, school, warehouse, mixed_use")
    area_sqm: float = Field(..., gt=0, description="Total area in square meters")
    floors: int = Field(..., ge=1, le=100, description="Number of floors")
    material: str = Field(..., description="One of: concrete, steel, wood, composite, masonry")
    region: str = Field("urban", description="One of: coastal, inland, mountainous, urban, suburban, desert, tropical, arctic")
    budget: float = Field(..., gt=0, description="Allocated budget in USD")
    safety_features: int = Field(3, ge=0, le=5, description="Safety features level (0-5)")
    latitude: Optional[float] = Field(None, description="Latitude for geospatial analysis")
    longitude: Optional[float] = Field(None, description="Longitude for geospatial analysis")


class CostBreakdown(BaseModel):
    total_estimated_cost: float
    materials_cost: float
    labor_cost: float
    equipment_cost: float
    permits_and_fees: float
    contingency: float
    overhead: float
    budget: float
    budget_difference: float
    budget_status: str


class SchedulePhase(BaseModel):
    phase: str
    duration_days: int
    start_day: int
    end_day: int


class ScheduleResponse(BaseModel):
    total_days: int
    phases: list[SchedulePhase]
    estimated_completion_months: float


class FailureResponse(BaseModel):
    budget_overrun_probability: float
    schedule_delay_probability: float
    resource_shortage_probability: float
    overall_failure_risk: float
    risk_level: str
    risk_factors: list[str]


class ResilienceResponse(BaseModel):
    flood_score: float
    earthquake_score: float
    fire_score: float
    heat_score: float
    overall_score: float
    grade: str
    recommendations: list[str]


class BlueprintResponse(BaseModel):
    svg: str
    building_type: str
    floors: int
    area_sqm: float
    description: str


class ScenarioInput(BaseModel):
    base: ProjectInput
    modified: ProjectInput


class ScenarioResult(BaseModel):
    cost: float
    schedule_days: int
    failure_risk: float
    resilience_score: float


class ScenarioResponse(BaseModel):
    base: ScenarioResult
    modified: ScenarioResult
    cost_delta: float
    schedule_delta: int
    failure_delta: float
    resilience_delta: float


class ChatRequest(BaseModel):
    message: str
    context: Optional[dict] = None


class ChatResponse(BaseModel):
    response: str
    model: str


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "model_loaded": model_artifact is not None,
        "version": "1.0.0",
    }


@app.post("/api/estimate-cost", response_model=CostBreakdown)
async def estimate_cost(project: ProjectInput):
    """Estimate project cost with detailed breakdown (in INR)."""
    features = encode_features(
        project.building_type, project.area_sqm, project.floors,
        project.material, project.region, project.budget,
        project.safety_features,
    )
    predictions = predict_targets(features)
    total = predictions["estimated_cost"] * USD_TO_INR  # Convert to INR

    # Itemized breakdown based on industry ratios
    materials = total * 0.40
    labor = total * 0.30
    equipment = total * 0.12
    permits = total * 0.05
    contingency = total * 0.08
    overhead = total * 0.05

    return CostBreakdown(
        total_estimated_cost=round(total, 2),
        materials_cost=round(materials, 2),
        labor_cost=round(labor, 2),
        equipment_cost=round(equipment, 2),
        permits_and_fees=round(permits, 2),
        contingency=round(contingency, 2),
        overhead=round(overhead, 2),
        budget=round(project.budget, 2),
        budget_difference=round(project.budget - total, 2),
        budget_status="Under Budget" if project.budget >= total else "Over Budget",
    )


@app.post("/api/generate-schedule", response_model=ScheduleResponse)
async def generate_schedule(project: ProjectInput):
    """Generate a construction schedule with phase breakdown."""
    features = encode_features(
        project.building_type, project.area_sqm, project.floors,
        project.material, project.region, project.budget,
        project.safety_features,
    )
    predictions = predict_targets(features)
    total_days = int(predictions["schedule_days"])

    # Phase breakdown (proportional to total)
    phase_ratios = [
        ("Site Preparation & Foundation", 0.12),
        ("Structural Framework", 0.22),
        ("Exterior Envelope", 0.15),
        ("MEP Rough-In", 0.14),
        ("Interior Finishes", 0.18),
        ("MEP Finalization", 0.08),
        ("Testing & Commissioning", 0.06),
        ("Final Inspection & Handover", 0.05),
    ]

    phases = []
    current_day = 1
    for name, ratio in phase_ratios:
        dur = max(7, int(total_days * ratio))
        phases.append(SchedulePhase(
            phase=name,
            duration_days=dur,
            start_day=current_day,
            end_day=current_day + dur - 1,
        ))
        current_day += dur

    return ScheduleResponse(
        total_days=total_days,
        phases=phases,
        estimated_completion_months=round(total_days / 30.0, 1),
    )


@app.post("/api/predict-failure", response_model=FailureResponse)
async def predict_failure(project: ProjectInput):
    """Predict failure probabilities combining ML + heuristics."""
    features = encode_features(
        project.building_type, project.area_sqm, project.floors,
        project.material, project.region, project.budget,
        project.safety_features,
    )
    predictions = predict_targets(features)

    bop = predictions["budget_overrun_prob"]
    sdp = predictions["schedule_delay_prob"]
    rsp = predictions["resource_shortage_prob"]
    ofp = predictions["overall_failure_prob"]

    # Determine risk level
    if ofp < 0.2:
        level = "Low"
    elif ofp < 0.4:
        level = "Moderate"
    elif ofp < 0.6:
        level = "High"
    else:
        level = "Critical"

    # Identify top risk factors
    factors = []
    if bop > 0.4:
        factors.append("High budget overrun risk — consider increasing contingency")
    if sdp > 0.4:
        factors.append("Schedule delay likely — review resource allocation")
    if rsp > 0.3:
        factors.append("Resource shortage risk — pre-order critical materials")
    if SEISMIC_RISK.get(project.region, 0) > 0.5:
        factors.append(f"High seismic risk in {project.region} region")
    if FLOOD_RISK.get(project.region, 0) > 0.5:
        factors.append(f"Elevated flood risk in {project.region} region")
    if project.floors > 30:
        factors.append("Tall structure adds complexity and timeline pressure")
    if not factors:
        factors.append("No critical risk factors identified")

    return FailureResponse(
        budget_overrun_probability=round(bop, 4),
        schedule_delay_probability=round(sdp, 4),
        resource_shortage_probability=round(rsp, 4),
        overall_failure_risk=round(ofp, 4),
        risk_level=level,
        risk_factors=factors,
    )


@app.post("/api/resilience-score", response_model=ResilienceResponse)
async def resilience_score(project: ProjectInput):
    """Evaluate disaster resilience across categories."""
    features = encode_features(
        project.building_type, project.area_sqm, project.floors,
        project.material, project.region, project.budget,
        project.safety_features,
    )
    predictions = predict_targets(features)

    fl = predictions["flood_resilience"]
    eq = predictions["earthquake_resilience"]
    fi = predictions["fire_resilience"]
    ht = predictions["heat_resilience"]
    ov = predictions["overall_resilience"]

    # Grade
    if ov >= 80:
        grade = "A"
    elif ov >= 65:
        grade = "B"
    elif ov >= 50:
        grade = "C"
    elif ov >= 35:
        grade = "D"
    else:
        grade = "F"

    # Recommendations
    recs = []
    if fl < 50:
        recs.append("Install flood barriers and improve drainage systems")
    if eq < 50:
        recs.append("Upgrade structural reinforcement for seismic resilience")
    if fi < 50:
        recs.append("Increase fire suppression systems and use fire-resistant materials")
    if ht < 50:
        recs.append("Improve thermal insulation and HVAC capacity")
    if project.safety_features < 3:
        recs.append("Increase safety feature investment to at least level 3")
    if not recs:
        recs.append("Project meets resilience standards across all categories")

    return ResilienceResponse(
        flood_score=round(fl, 2),
        earthquake_score=round(eq, 2),
        fire_score=round(fi, 2),
        heat_score=round(ht, 2),
        overall_score=round(ov, 2),
        grade=grade,
        recommendations=recs,
    )


@app.post("/api/generate-blueprint", response_model=BlueprintResponse)
async def generate_blueprint(project: ProjectInput):
    """Generate a conceptual SVG floor plan based on project parameters."""
    # Deterministic seed from project params
    seed_str = f"{project.building_type}-{project.area_sqm}-{project.floors}-{project.material}"
    seed_val = int(hashlib.md5(seed_str.encode()).hexdigest()[:8], 16) % 10000
    rng = np.random.RandomState(seed_val)

    area_per_floor = project.area_sqm / max(project.floors, 1)
    side = math.sqrt(area_per_floor)
    scale = 400 / max(side, 1)
    w = side * scale
    h = side * scale * 0.75

    svg_parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {int(w + 80)} {int(h + 80)}" '
        f'width="{int(w + 80)}" height="{int(h + 80)}" '
        f'style="background:#0a0e1a;font-family:Inter,sans-serif">',
        # Grid
        '<defs>',
        '<pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">',
        '<path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1a2040" stroke-width="0.5"/>',
        '</pattern>',
        '</defs>',
        f'<rect width="{int(w + 80)}" height="{int(h + 80)}" fill="url(#grid)"/>',
        # Building outline
        f'<rect x="40" y="40" width="{int(w)}" height="{int(h)}" '
        f'fill="none" stroke="#00d4ff" stroke-width="2" rx="3"/>',
    ]

    # Room layout based on building type
    room_configs = {
        "residential": [("Living Room", 0.30), ("Kitchen", 0.15), ("Bedroom 1", 0.20),
                         ("Bedroom 2", 0.15), ("Bathroom", 0.10), ("Hallway", 0.10)],
        "commercial": [("Open Office", 0.40), ("Meeting Room", 0.15), ("Reception", 0.15),
                        ("Server Room", 0.10), ("Break Room", 0.10), ("Restrooms", 0.10)],
        "industrial": [("Production Floor", 0.50), ("Storage", 0.20), ("Loading Dock", 0.10),
                        ("Office", 0.10), ("Maintenance", 0.10)],
        "hospital": [("Patient Wards", 0.30), ("Operating Theater", 0.15), ("ICU", 0.15),
                      ("Reception", 0.10), ("Lab", 0.10), ("Pharmacy", 0.10), ("Staff Room", 0.10)],
        "school": [("Classroom 1", 0.20), ("Classroom 2", 0.20), ("Library", 0.15),
                    ("Cafeteria", 0.15), ("Admin Office", 0.10), ("Sports Hall", 0.20)],
        "warehouse": [("Main Storage", 0.60), ("Loading Area", 0.15), ("Office", 0.10),
                       ("Dispatch", 0.10), ("Rest Area", 0.05)],
        "mixed_use": [("Retail Space", 0.25), ("Office Area", 0.25), ("Apartment", 0.20),
                       ("Lobby", 0.10), ("Parking", 0.10), ("Utility", 0.10)],
    }

    rooms = room_configs.get(project.building_type, room_configs["commercial"])
    colors = ["#1a3a5c", "#1a4a3c", "#3a1a5c", "#5c3a1a", "#1a5c5c", "#4a1a3c", "#2a4a1a"]

    # Simple grid layout for rooms
    cols = math.ceil(math.sqrt(len(rooms)))
    rows_count = math.ceil(len(rooms) / cols)
    cell_w = w / cols
    cell_h = h / rows_count

    for i, (room_name, ratio) in enumerate(rooms):
        col = i % cols
        row = i // cols
        rx = 40 + col * cell_w + 2
        ry = 40 + row * cell_h + 2
        rw = cell_w - 4
        rh = cell_h - 4
        color = colors[i % len(colors)]

        svg_parts.append(
            f'<rect x="{rx:.0f}" y="{ry:.0f}" width="{rw:.0f}" height="{rh:.0f}" '
            f'fill="{color}" fill-opacity="0.4" stroke="#00d4ff" stroke-width="1" rx="2"/>'
        )
        # Room label
        tx = rx + rw / 2
        ty = ry + rh / 2
        font_size = min(12, rw / len(room_name) * 1.5)
        svg_parts.append(
            f'<text x="{tx:.0f}" y="{ty:.0f}" fill="#e0e8ff" '
            f'font-size="{font_size:.0f}" text-anchor="middle" '
            f'dominant-baseline="middle">{room_name}</text>'
        )
        # Area annotation
        room_area = area_per_floor * ratio
        svg_parts.append(
            f'<text x="{tx:.0f}" y="{ty + font_size + 4:.0f}" fill="#7088a0" '
            f'font-size="{max(8, font_size - 2):.0f}" text-anchor="middle" '
            f'dominant-baseline="middle">{room_area:.0f} m²</text>'
        )

    # Door markers
    for i in range(min(len(rooms), 3)):
        dx = 40 + rng.uniform(0.2, 0.8) * w
        svg_parts.append(
            f'<rect x="{dx:.0f}" y="38" width="16" height="4" fill="#ffd700" rx="1"/>'
        )

    # Title
    svg_parts.append(
        f'<text x="{(w + 80) / 2:.0f}" y="25" fill="#00d4ff" font-size="14" '
        f'text-anchor="middle" font-weight="bold">'
        f'{project.building_type.replace("_", " ").title()} — Floor Plan '
        f'({area_per_floor:.0f} m²/floor)</text>'
    )

    svg_parts.append("</svg>")
    svg_str = "\n".join(svg_parts)

    return BlueprintResponse(
        svg=svg_str,
        building_type=project.building_type,
        floors=project.floors,
        area_sqm=project.area_sqm,
        description=f"Conceptual {project.building_type} floor plan with "
                     f"{len(rooms)} rooms, {area_per_floor:.0f} m² per floor, "
                     f"{project.material} construction.",
    )


@app.post("/api/simulate-scenario", response_model=ScenarioResponse)
async def simulate_scenario(scenario: ScenarioInput):
    """Compare base vs modified project scenarios (costs in INR)."""
    def evaluate(p: ProjectInput) -> ScenarioResult:
        features = encode_features(
            p.building_type, p.area_sqm, p.floors,
            p.material, p.region, p.budget,
            p.safety_features,
        )
        preds = predict_targets(features)
        return ScenarioResult(
            cost=round(preds["estimated_cost"] * USD_TO_INR, 2),  # Convert to INR
            schedule_days=int(preds["schedule_days"]),
            failure_risk=round(preds["overall_failure_prob"], 4),
            resilience_score=round(preds["overall_resilience"], 2),
        )

    base = evaluate(scenario.base)
    modified = evaluate(scenario.modified)

    return ScenarioResponse(
        base=base,
        modified=modified,
        cost_delta=round(modified.cost - base.cost, 2),
        schedule_delta=modified.schedule_days - base.schedule_days,
        failure_delta=round(modified.failure_risk - base.failure_risk, 4),
        resilience_delta=round(modified.resilience_score - base.resilience_score, 2),
    )


@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Proxy chat requests to Groq LLM API."""
    api_key = os.getenv("GROQ_API_KEY", "")
    if not api_key:
        # Return a helpful fallback response
        return ChatResponse(
            response=(
                "I'm BuildAtlas Copilot. The Groq API key is not configured on the server. "
                "Please set the GROQ_API_KEY environment variable to enable AI-powered responses. "
                "In the meantime, I can tell you that BuildAtlas provides cost estimation, "
                "schedule generation, failure prediction, resilience scoring, and blueprint "
                "generation for construction projects."
            ),
            model="fallback",
        )

    # Build context-aware system prompt
    system_prompt = (
        "You are BuildAtlas Copilot, an expert AI assistant for construction project planning. "
        "You help with cost estimation, scheduling, risk assessment, material selection, "
        "disaster resilience, and construction best practices. "
        "Provide precise, actionable advice grounded in engineering principles."
    )

    if request.context:
        context_str = "\n".join(f"  {k}: {v}" for k, v in request.context.items())
        system_prompt += f"\n\nCurrent project context:\n{context_str}"

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": "llama-3.3-70b-versatile",
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": request.message},
                    ],
                    "temperature": 0.7,
                    "max_tokens": 1024,
                },
            )
            resp.raise_for_status()
            data = resp.json()
            return ChatResponse(
                response=data["choices"][0]["message"]["content"],
                model=data.get("model", "llama-3.3-70b-versatile"),
            )
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat service error: {str(e)}")


@app.post("/api/location-insights")
async def get_location_insights(data: dict):
    """
    Analyze location and provide construction recommendations.
    
    Input:
      - latitude, longitude
      - building_type, area_sqm, floors, material, region
    
    Output:
      - Risk factors (seismic, flood, fire, heat)
      - Infrastructure nearby
      - Construction recommendations
    """
    try:
        lat = data.get('latitude', 0)
        lng = data.get('longitude', 0)
        building_type = data.get('building_type', 'residential')
        material = data.get('material', 'concrete')
        region = data.get('region', 'urban')
        area = data.get('area_sqm', 1000)
        
        # Get risk factors based on location
        seismic = SEISMIC_RISK.get(region, 0.3)
        flood = FLOOD_RISK.get(region, 0.3)
        fire = FIRE_RISK.get(material, 0.25)
        heat = HEAT_RISK.get(region, 0.4)
        
        # Generate location-based recommendations
        recommendations = []
        
        if seismic > 0.6:
            recommendations.append("High seismic activity detected. Implement earthquake-resistant design with reinforced concrete and flexible joints.")
        
        if flood > 0.6:
            recommendations.append("Flood risk is significant. Design buildings with elevated foundations and waterproof basements.")
        
        if fire > 0.5:
            recommendations.append("High fire risk material. Increase fire suppression systems and use fire-resistant coatings.")
        
        if heat > 0.7:
            recommendations.append("Extreme heat exposure. Use reflective roofing, natural ventilation, and thermal insulation.")
        
        if area > 5000:
            recommendations.append("Large area construction. Consider phased development to manage logistics.")
        
        if building_type == "hospital":
            recommendations.append("Hospital construction requires redundant utilities, advanced HVAC, and isolation rooms.")
        elif building_type == "school":
            recommendations.append("School construction needs playground safety, emergency exits, and classroom acoustics.")
        
        # Infrastructure proximity check (mock data)
        nearby_infrastructure = {
            "hospitals": 2.3,
            "schools": 1.1,
            "public_transport": 0.8,
            "parks": 0.5,
        }
        
        return {
            "latitude": lat,
            "longitude": lng,
            "risk_factors": {
                "seismic": round(seismic, 2),
                "flood": round(flood, 2),
                "fire": round(fire, 2),
                "heat": round(heat, 2),
                "overall": round((seismic + flood + fire + heat) / 4, 2),
            },
            "nearby_infrastructure": nearby_infrastructure,
            "recommendations": recommendations,
            "investment_priority": "High" if (seismic + flood + fire + heat) / 4 > 0.5 else "Medium" if (seismic + flood + fire + heat) / 4 > 0.3 else "Low",
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Location analysis error: {str(e)}")



if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
