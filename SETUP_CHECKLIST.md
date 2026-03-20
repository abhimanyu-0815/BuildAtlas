# BuildAtlas Setup & Verification Checklist

## ✅ Project Overview

**BuildAtlas** is a production-grade AI-driven construction intelligence platform featuring:
- ML-powered cost estimation, scheduling, and risk prediction
- Geospatial and disaster resilience analysis  
- Conversational AI copilot (Groq LLM integration)
- What-if scenario comparison
- Conceptual blueprint generation

---

## 📦 What's Implemented

### Backend (FastAPI + scikit-learn)
- [x] Full API with 7 endpoints (health, cost, schedule, failure, resilience, blueprint, chat, scenario)
- [x] Pydantic request/response validation models
- [x] ML model training pipeline (train_model.py)
- [x] Hybrid dataset generation (generate_dataset.py)
- [x] CORS enabled for frontend integration
- [x] Groq LLM proxy with fallback logic
- [x] Deterministic heuristics for budget, schedule, and resilience
- [x] SVG-based floor plan generation with room layouts

### Frontend (React 18 + Vite)
- [x] 8 core modules (Cost, Schedule, Failure, Resilience, Blueprint, Location, Chat, What-If)
- [x] Responsive dark-theme GUI with glassmorphism design
- [x] Recharts visualizations (bar, pie, timeline charts)
- [x] Form inputs with live project parameter updates
- [x] Chat interface with message history
- [x] What-if scenario comparison with side-by-side metrics
- [x] Location picker with geospatial region classification

### Utilities & Styling
- [x] groq.js — Groq/backend LLM proxy
- [x] weather.js — Climate risk model with zone classification
- [x] seismic.js — Seismic hazard zone mapping
- [x] index.css — Complete design system with CSS custom properties
- [x] Vite config with React plugin

### Configuration Files
- [x] backend/.env — Backend settings
- [x] frontend/.env — Frontend environment
- [x] backend/requirements.txt — Python dependencies
- [x] frontend/package.json — npm dependencies
- [x] README.md — Complete documentation

---

## 🚀 Getting Started

### 1. Backend Setup (5 minutes)

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# Linux/Mac: source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Generate Training Data (3–5 minutes)

```bash
python model/generate_dataset.py
```

**Outputs:**
- `model/construction_dataset.csv` (5,000 rows)

### 3. Train ML Models (2–5 minutes)

```bash
python model/train_model.py
```

**Outputs:**
- `model/construction_model.pkl` (15–25 MB)
- Console output showing R² and MAE for each target

### 4. Start Backend Server

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**Verify:**
- `http://localhost:8000/docs` — OpenAPI documentation
- `http://localhost:8000/api/health` — Should return healthy

### 5. Frontend Setup (2 minutes)

```bash
cd ../frontend
npm install
npm run dev
```

**Verify:**
- Browser opens to `http://localhost:5173`
- Default project loads (Commercial, 2500 m², 10 floors)

---

## 🧪 Testing the System

### Scenario 1: Cost Estimation
1. Navigate to **Cost Estimator**
2. Adjust parameters (area, floors, material, budget)
3. Click "Estimate Cost"
4. Verify breakdown chart and budget status

### Scenario 2: Risk Analysis
1. Navigate to **Failure Risk Predictor**
2. Click "Predict Failure Risks"
3. Review risk gauges and identified factors
4. Overall risk (%) should be 5–95%

### Scenario 3: Blueprint Generation
1. Navigate to **Blueprint Generator**
2. Click "Generate Blueprint"
3. Verify SVG floor plan renders with rooms

### Scenario 4: What-If Comparison
1. Navigate to **What-If Comparison**
2. Modify parameters (increase floors, change material)
3. Click "Compare Scenarios"
4. See side-by-side metrics and deltas

### Scenario 5: AI Chat (Optional)
1. Navigate to **AI Copilot**
2. Ask a question: "What material is best for this project?"
3. Verify response from Groq API or backend proxy

---

## 📋 File Structure Verification

```
BuildAtlas/
├── backend/
│   ├── main.py                        ✅ Complete API
│   ├── requirements.txt               ✅ Dependencies
│   ├── .env                          ✅ Config template
│   └── model/
│       ├── generate_dataset.py       ✅ Data pipeline
│       ├── train_model.py            ✅ ML training
│       ├── construction_dataset.csv  ⏳ Generated on demand
│       ├── construction_model.pkl    ⏳ Generated on demand
│       └── raw_data/                 ⏳ Downloads on demand
├── frontend/
│   ├── src/
│   │   ├── App.jsx                   ✅ Root component
│   │   ├── main.jsx                  ✅ Entry point
│   │   ├── index.css                 ✅ Design system
│   │   ├── components/
│   │   │   ├── CostEstimator.jsx     ✅ Complete
│   │   │   ├── ScheduleGenerator.jsx ✅ Complete
│   │   │   ├── FailurePredictor.jsx  ✅ Complete
│   │   │   ├── ResilienceScore.jsx   ✅ Complete
│   │   │   ├── BlueprintGenerator.jsx ✅ Complete
│   │   │   ├── LocationMap.jsx       ✅ Complete
│   │   │   ├── CopilotChat.jsx       ✅ Complete
│   │   │   └── WhatIfComparison.jsx  ✅ Complete
│   │   └── utils/
│   │       ├── groq.js               ✅ Complete
│   │       ├── weather.js            ✅ Complete
│   │       └── seismic.js            ✅ Complete
│   ├── index.html                    ✅ HTML template
│   ├── .env                          ✅ Config template
│   ├── package.json                  ✅ Dependencies
│   ├── vite.config.js                ✅ Build config
│   └── node_modules/                 ⏳ Created on npm install
├── README.md                         ✅ Documentation
└── SETUP_CHECKLIST.md               ✅ This file
```

---

## ⚙️ Configuration Guide

### Backend (.env)

```env
# Groq API Key (optional — get from console.groq.com)
GROQ_API_KEY=gsk_your_api_key_here

# Server
HOST=0.0.0.0
PORT=8000

# Environment
ENVIRONMENT=development

# CORS Origins
CORS_ORIGINS=http://localhost:3000,http://localhost:5173,http://127.0.0.1:5173
```

### Frontend (.env)

```env
# Backend API URL
VITE_API_BASE_URL=http://localhost:8000

# Optional: Client-side Groq key (if not set, backend proxy used)
VITE_GROQ_API_KEY=

# App metadata
VITE_APP_NAME=BuildAtlas
VITE_APP_VERSION=1.0.0
VITE_ENVIRONMENT=development
```

---

## 🔍 Verification Steps

### Backend Health
```bash
curl http://localhost:8000/api/health
# Expected:
# {"status":"healthy","model_loaded":true,"version":"1.0.0"}
```

### Cost Estimation Test
```bash
curl -X POST http://localhost:8000/api/estimate-cost \
  -H "Content-Type: application/json" \
  -d '{
    "building_type": "commercial",
    "area_sqm": 2500,
    "floors": 10,
    "material": "concrete",
    "region": "urban",
    "budget": 5000000,
    "safety_features": 3
  }'
```

### Frontend Build (Production)
```bash
cd frontend
npm run build
# Outputs to frontend/dist/
```

---

## 🐛 Common Issues & Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| Model not loading | `construction_model.pkl` doesn't exist | Run `python model/train_model.py` |
| CORS errors on frontend | Frontend not in `CORS_ORIGINS` | Update `backend/.env` |
| Chat not responding | No Groq API key + backend not running | Ensure backend server is running on port 8000 |
| Dataset download fails | Network/Kaggle credentials | Run `generate_dataset.py` standalone; manual download optional |
| Frontend shows 404 | Vite dev server not running | Run `npm run dev` from frontend directory |
| Slow API responses | Large model loading | Model loads once at startup; subsequent calls are <100ms |

---

## 📊 Expected Performance

| Component | Time | Notes |
|-----------|------|-------|
| Backend startup | 1–2s | Including model loading |
| Cost estimation API | 20–50ms | With model inference |
| Blueprint generation | 50–100ms | SVG creation |
| Frontend page load | <2s | Vite optimized |
| Chat response | 2–5s | Depends on Groq latency |

---

## 🎓 Key Concepts

### ML Pipeline
1. **Dataset Generation** → Hybrid real-world + synthetic data augmentation
2. **Feature Engineering** → Building type codes, risk composites, material multipliers
3. **Model Training** → Separate GBR for each of 11 targets
4. **Inference** → StandardScaler → Model predictions → JSON response

### API Design
- **Request Validation** — Pydantic models enforce type/range checks
- **Response Schemas** — Consistent structure across all endpoints
- **Error Handling** — HTTP exception codes with descriptive messages
- **CORS Enabled** — Cross-origin requests from frontend allowed

### Frontend Architecture
- **State Management** — React hooks (useState) + prop drilling
- **Component Composition** — Modular, single-responsibility design
- **Styling** — CSS Grid/Flexbox + custom properties
- **Data Fetching** — async/await with error boundaries

---

## 🚀 Next Steps for Deployment

### Local Production
```bash
# Backend
uvicorn main:app --host 0.0.0.0 --port 8000

# Frontend build
npm run build
npx serve dist
```

### Cloud Deployment (AWS/GCP/Azure)
1. Containerize:
   - Backend → Docker image, push to ECR/GCR/ACR
   - Frontend → Static build, serve via CloudFront/CDN
2. Deploy:
   - Backend → ECS/Cloud Run/App Service
   - Database (optional) → RDS/Cloud SQL/CosmosDB
3. Configure:
   - Secrets → API keys in environment/vault
   - Domains → Point DNS to load balancer
   - HTTPS → Enable TLS certificates

---

## 📚 API Endpoint Reference

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/health` | GET | Server status check |
| `/api/estimate-cost` | POST | Cost breakdown |
| `/api/generate-schedule` | POST | Timeline phases |
| `/api/predict-failure` | POST | Risk probabilities |
| `/api/resilience-score` | POST | Disaster resilience |
| `/api/generate-blueprint` | POST | SVG floor plan |
| `/api/simulate-scenario` | POST | What-if comparison |
| `/api/chat` | POST | Copilot responses |
| `/docs` | GET | OpenAPI documentation |

---

## ✨ Features Highlight

### Deterministic Engineering Heuristics
- Cost: Base cost/m² × material multiplier × floor premium
- Schedule: Base days/floor × area factor × risk delay
- Failure: Weighted combination of budget ratio, location risk, floor count, safety features
- Resilience: Material resistance + safety investment + location hazards

### ML Predictions
- **Inputs:** 12 features (building type, area, floors, material, region, budget, risks, safety)
- **Outputs:** 11 targets (cost, schedule, 4 failure probabilities, overall failure, 4 resilience scores, overall resilience)
- **Algorithm:** Gradient Boosting Regressor (per target)
- **Accuracy:** R² typically 0.7–0.85 depending on target

### Geospatial Analysis
- Climate zones by latitude (equatorial → arctic)
- Seismic zones (1–5 risk levels)
- Coastal/mountainous heuristics
- Region-specific risk multipliers

---

## 🎯 Success Criteria

✅ Backend runs without errors  
✅ Models train to R² > 0.70  
✅ Frontend loads and displays default project  
✅ All 8 UI modules accessible and functional  
✅ Cost estimation, scheduling, and failure prediction work end-to-end  
✅ Chat responds (with or without Groq key)  
✅ What-if comparison calculates scenario deltas  
✅ Blueprint generates and renders SVG  

---

## 📖 Documentation

- **README.md** — Full system overview and setup
- **API Documentation** — Interactive at `/docs` (OpenAPI/Swagger)
- **Code Comments** — Inline documentation in main.py, components
- **This Checklist** — Quick reference for setup & verification

---

**Happy Building! 🏗️**

---

**Version:** 1.0.0  
**Status:** Production-Ready (Hackathon Release)  
**Last Updated:** March 20, 2026
