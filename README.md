# BuildAtlas — Smart Construction Intelligence Platform

A [production-grade AI-driven pre-construction intelligence platform that leverages deterministic engineering logic, machine learning, geospatial heuristics, and generative AI to analyze construction projects before execution.

## 🎯 Features

### Core Modules
- **Cost Estimator** — AI-powered cost breakdown with material, labor, equipment, permits, contingency, and overhead itemization
- **Schedule Generator** — Deterministic construction timeline with phase-based scheduling
- **Failure Predictor** — ML predictions for budget overrun, schedule delay, and resource shortage probabilities
- **Resilience Score** — Disaster resilience evaluation (flood, earthquake, fire, heat) with grading system
- **Blueprint Generator** — SVG-based conceptual floor plan generation
- **Location Map** — Geospatial region classification and risk analysis
- **AI Copilot** — Context-aware conversational assistant (Groq LLM)
- **What-If Comparison** — Scenario simulation with side-by-side parameter comparison

### Technical Stack
- **Frontend:** React 18 + Vite + Recharts (visualizations) + react-icons
- **Backend:** FastAPI + scikit-learn (ML) + joblib (model serialization)
- **ML:** Gradient Boosting Regressors for multi-output predictions
- **Data:** Hybrid dataset generation combining real-world construction data

---

## 📋 Prerequisites

### System Requirements
- Python 3.9+
- Node.js 16+ & npm
- 2GB disk space for datasets/models

### API Keys
- **Groq API Key** (optional, for AI Copilot) — get from [console.groq.com](https://console.groq.com)

---

## 🚀 Quick Start

### 1. Backend Setup

#### Step 1a: Navigate to Backend
```bash
cd backend
```

#### Step 1b: Create Python Virtual Environment
```bash
# Windows
python -m venv .venv
.venv\Scripts\activate

# Linux/Mac
python3 -m venv .venv
source .venv/bin/activate
```

#### Step 1c: Install Dependencies
```bash
pip install -r requirements.txt
```

#### Step 1d: Generate Training Dataset
```bash
# This downloads real-world construction data and generates augmented features
python model/generate_dataset.py
```

**Expected Output:**
- `model/construction_dataset.csv` (~5000 rows with 23 columns)
- Features: building_type_code, area_sqm, floors, material_code, region_code, budget, location_risk, safety_features, seismic_risk, flood_risk, fire_risk, heat_risk
- Targets: estimated_cost, schedule_days, budget_overrun_prob, schedule_delay_prob, resource_shortage_prob, overall_failure_prob, flood_resilience, earthquake_resilience, fire_resilience, heat_resilience, overall_resilience

#### Step 1e: Train ML Models
```bash
# Trains 11 target models (GBR-based) and saves to construction_model.pkl
python model/train_model.py
```

**Expected Output:**
- `model/construction_model.pkl` (~15–25 MB)
- Training metrics showing R² scores per target model

#### Step 1f: Configure Environment
Edit or create `backend/.env`:
```env
GROQ_API_KEY=gsk_your_api_key_here  # Optional for copilot
HOST=0.0.0.0
PORT=8000
ENVIRONMENT=development
```

#### Step 1g: Start Backend Server
```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**Verification:**
- Navigate to `http://localhost:8000/docs` → OpenAPI documentation
- Navigate to `http://localhost:8000/api/health` → Should return `{ "status": "healthy", "model_loaded": true, "version": "1.0.0" }`

---

### 2. Frontend Setup

#### Step 2a: Navigate to Frontend
```bash
cd frontend
```

#### Step 2b: Install Dependencies
```bash
npm install
```

#### Step 2c: Configure Environment
Edit `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_GROQ_API_KEY=  # Leave empty to use backend proxy
```

#### Step 2d: Start Development Server
```bash
npm run dev
```

**Verification:**
- Frontend should be accessible at `http://localhost:5173` (or `http://127.0.0.1:5173`)
- Default project loaded: Commercial building, 2500 m², 10 floors, urban region, $5M budget

---

## 📐 API Endpoints

### Health Check
```http
GET /api/health
```

### Cost Estimation
```http
POST /api/estimate-cost
Content-Type: application/json

{
  "building_type": "commercial",
  "area_sqm": 2500,
  "floors": 10,
  "material": "concrete",
  "region": "urban",
  "budget": 5000000,
  "safety_features": 3,
  "latitude": 28.6139,
  "longitude": 77.2090
}
```

### Schedule Generation
```http
POST /api/generate-schedule
(Same payload as cost estimation)
```

### Failure Prediction
```http
POST /api/predict-failure
(Same payload as cost estimation)
```

### Resilience Scoring
```http
POST /api/resilience-score
(Same payload as cost estimation)
```

### Blueprint Generation
```http
POST /api/generate-blueprint
(Same payload as cost estimation)
```

### Scenario Simulation (What-If)
```http
POST /api/simulate-scenario
Content-Type: application/json

{
  "base": { ... project parameters ... },
  "modified": { ... modified parameters ... }
}
```

### Chat / Copilot
```http
POST /api/chat
Content-Type: application/json

{
  "message": "What material would you recommend?",
  "context": {
    "building_type": "commercial",
    "area_sqm": 2500,
    ...
  }
}
```

---

## 🤖 ML Model Architecture

### Feature Vector (12 dimensions)
```
[building_type_code, area_sqm, floors, material_code, region_code,
 budget, location_risk, safety_features, seismic_risk, 
 flood_risk, fire_risk, heat_risk]
```

### Target Variables (11 outputs)
- **Regression:** estimated_cost, schedule_days
- **Probability:** budget_overrun_prob, schedule_delay_prob, resource_shortage_prob, overall_failure_prob
- **Scores (0–100):** flood_resilience, earthquake_resilience, fire_resilience, heat_resilience, overall_resilience

### Model Type
- **Algorithm:** Gradient Boosting Regressor (scikit-learn)
- **Configuration:**
  - Cost/schedule: 200 estimators, depth 6, learning rate 0.1
  - Probabilities: 150 estimators, depth 5, learning rate 0.08
  - Resilience: 150 estimators, depth 5, learning rate 0.1
- **Train/Test:** 80/20 split
- **Normalization:** StandardScaler on feature matrix

### Inference
- Models are loaded at FastAPI startup from `construction_model.pkl`
- If model unavailable, system falls back to deterministic heuristics
- Predictions returned as JSON with 2–4 decimal precision

---

## 🎨 Frontend Architecture

### Component Structure
```
App.jsx (routing & state management)
├── CostEstimator (cost breakdown + chart)
├── ScheduleGenerator (timeline visualization)
├── FailurePredictor (risk gauges)
├── ResilienceScore (resilience matrix + radar)
├── BlueprintGenerator (SVG floor plan)
├── LocationMap (coordinate & region picker)
├── CopilotChat (conversational interface)
└── WhatIfComparison (scenario comparison)
```

### Styling
- **CSS Custom Properties** for design tokens (colors, spacing, transitions)
- **Glassmorphism** design system with semi-transparent cards
- **Responsive Grid Layouts** (CSS Grid + auto-fit)
- **Dark Theme** (#060a14 to #111827 gradient background)
- **Accent Colors:** Cyan (#00d4ff), Purple (#7c3aed), Amber (#f59e0b)

### Charting
- **Recharts** for bar, pie, radar, and timeline visualizations
- **React Icons** v5.3 (Heroicons 2) for navigation

---

## 🔧 Data Generation Pipeline

### Data Sources
1. **Figshare Construction Projects Dataset**
   - Real-world Taiwan construction projects (area, floors, cost, duration)
   - Normalized and feature-engineered

2. **Kaggle Building Performance Dataset** (optional)
   - Cost deviations, schedule deviations, task progress
   - Labor availability, equipment usage metrics

3. **Synthetic Fallback**
   - Generated if real datasets unavailable
   - Engineering-grounded distributions match real-world patterns

### Feature Engineering
- **Cost Estimation:** Base cost per sqm × material multiplier × floor premium × area
- **Schedule:** Base days per floor × area factor × risk delay multiplier
- **Failure Probabilities:** Composite of budget ratio, location risk, floor count, safety features
- **Resilience Scores:** Derived from disaster risk × safety investment + material resistance

---

## 📦 Deployment

### Docker (Optional)

**Backend Dockerfile:**
```dockerfile
FROM python:3.10-slim
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install -r requirements.txt
COPY backend .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Frontend Dockerfile:**
```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY frontend/package*.json .
RUN npm install
COPY frontend .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Environment Variables

**Backend (.env)**
```env
GROQ_API_KEY=gsk_your_key
HOST=0.0.0.0
PORT=8000
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
ENVIRONMENT=production
```

**Frontend (.env)**
```env
VITE_API_BASE_URL=https://api.buildatlas.com
VITE_GROQ_API_KEY=  # Optional
```

---

## 📚 Technical Documentation

### Model Training
- Run `python model/train_model.py` to re-train models on new datasets
- Models persist in `construction_model.pkl` (joblib serialized)
- Metrics logged to console (MAE, R² per target)

### API Response Schema
All endpoints return JSON with consistent structure:
```json
{
  "field_1": value,
  "field_2": value,
  ...
}
```

Error responses:
```json
{
  "detail": "Human-readable error message"
}
```

### Heuristic Fallback
If ML model unavailable, the system uses deterministic formulas:
- Cost: `base_cost × area × (1 + floors × 0.02) × material_mult`
- Failure: Weighted combination of budget ratio, location risk, floor count

---

## ✅ Quality Assurance

### Code Quality
- No external linting configured (use ESLint/Pylint as needed)
- Type hints in Python (Pydantic models for validation)
- PropTypes recommended for React components

### Testing
- Manual API testing via OpenAPI at `/docs`
- Frontend testing via npm test (vitest/jest setup recommended)

### Performance
- Backend: <100ms per API call (w/ model inference)
- Frontend: Vite dev mode w/ HMR
- Model loading: ~1–2 seconds on startup

---

## 🐛 Troubleshooting

### Model Not Loading
```
[WARN] Model not found at model/construction_model.pkl
       Falling back to heuristic-only mode.
```
→ Run `python model/train_model.py` to generate the model

### CORS Errors
→ Update `backend/.env` CORS_ORIGINS to include your frontend URL

### Chat Requests Failing
→ Check `GROQ_API_KEY` in `backend/.env`; system will proxy to backend if key missing

### Slow Dataset Generation
→ Downloading Figshare/Kaggle datasets may take 1–5 minutes on first run

---

## 🔐 Security Notes

- **API Keys:** Store `GROQ_API_KEY` in `.env` (excluded from git)
- **CORS:** Whitelist frontend domain in production
- **Validation:** All inputs validated via Pydantic schemas
- **HTTPS:** Use in production (update CORS_ORIGINS to https://)

---

## 📖 Additional Resources

- **Groq API:** [console.groq.com](https://console.groq.com)
- **FastAPI:** [fastapi.tiangolo.com](https://fastapi.tiangolo.com)
- **React:** [react.dev](https://react.dev)
- **Recharts:** [recharts.org](https://recharts.org)
- **Scikit-learn:** [scikit-learn.org](https://scikit-learn.org)

---

## 📝 License & Attribution

BuildAtlas is designed as a hackathon-ready starter codebase for advanced construction intelligence.

**Data Sources:**
- Figshare: Construction Projects Dataset
- Kaggle: Building Performance Dataset
- Seismic: USGS-inspired zone classification
- Climate: NOAA-inspired zone mapping

---

## 🎓 Learning Outcomes

This implementation demonstrates:
1. **Full-stack AI architecture** — ML backend + reactive frontend
2. **Production patterns** — API design, error handling, data validation
3. **Engineering heuristics** — Physics-based cost/schedule models
4. **Geospatial analysis** — Risk modeling by location
5. **Modern web stack** — React hooks, FastAPI, async patterns
6. **ML inference** — Ensemble predictions, fallback logic

---

**Last Updated:** March 20, 2026  
**Version:** 1.0.0 (Hackathon Ready)
