# BuildAtlas - Quick Start Guide

## 🚀 Fastest Way to Run Everything

### Option 1: One-Click Startup (Recommended)
```powershell
cd c:\Users\Abhimanyu\Documents\BuildAtlas
.\start.ps1
```

This will automatically:
- ✅ Kill any existing processes
- ✅ Start the FastAPI backend on http://127.0.0.1:8000
- ✅ Start the React frontend on http://localhost:5173
- ✅ Open two terminal windows (one for each server)

### Option 2: Manual Startup (if script doesn't work)

**Terminal 1 - Backend:**
```powershell
cd c:\Users\Abhimanyu\Documents\BuildAtlas\backend
& "c:/Users/Abhimanyu/Documents/BuildAtlas/.venv/Scripts/python.exe" "-m" "uvicorn" "main:app" "--host" "127.0.0.1" "--port" "8000"
```

**Terminal 2 - Frontend:**
```powershell
cd c:\Users\Abhimanyu\Documents\BuildAtlas\frontend
npm run dev
```

---

## 📍 Access Points

| Service | URL | Purpose |
|---------|-----|---------|
| **Frontend App** | http://localhost:5173 | Main web application |
| **Backend API** | http://127.0.0.1:8000 | REST API endpoints |
| **API Docs** | http://127.0.0.1:8000/docs | Interactive API documentation |
| **Health Check** | http://127.0.0.1:8000/api/health | Backend status |

---

## 🔑 Available API Endpoints

**Cost Estimation**
```bash
POST http://127.0.0.1:8000/api/estimate-cost
```

**Schedule Planning**
```bash
POST http://127.0.0.1:8000/api/generate-schedule
```

**Failure Risk Prediction**
```bash
POST http://127.0.0.1:8000/api/predict-failure
```

**Resilience Score**
```bash
POST http://127.0.0.1:8000/api/resilience-score
```

**Blueprint Generation**
```bash
POST http://127.0.0.1:8000/api/generate-blueprint
```

**Scenario Simulation**
```bash
POST http://127.0.0.1:8000/api/simulate-scenario
```

**AI Copilot Chat**
```bash
POST http://127.0.0.1:8000/api/chat
```

---

## 💻 System Status

- ✅ **Frontend**: React 18 + Vite (compiling correctly)
- ✅ **Backend**: FastAPI + Uvicorn (running)
- ✅ **Model**: Scikit-learn ML model loaded (fallback to heuristics if unavailable)
- ✅ **Database**: Not required (in-memory/heuristic mode)

---

## 🛠️ Troubleshooting

### Port Already in Use
If you get "port already in use" error:
```powershell
# Kill all Python processes
Get-Process | Where-Object {$_.ProcessName -eq 'python'} | Stop-Process -Force

# Kill all Node processes
Get-Process | Where-Object {$_.ProcessName -eq 'node'} | Stop-Process -Force
```

### API Not Responding
- Check if backend is running: `http://127.0.0.1:8000/api/health`
- Check backend terminal for errors
- Ensure both servers are on correct ports (8000 backend, 5173 frontend)

### Frontend Not Connecting to Backend
- Make sure backend is running first
- Check browser console (F12) for CORS errors
- API URL should be `http://127.0.0.1:8000/api` (hardcoded in utils/api.js)

---

## 📁 Project Structure

```
BuildAtlas/
├── frontend/                    # React app (Vite)
│   ├── src/
│   │   ├── App.jsx             # Landing page
│   │   ├── pages/Dashboard.jsx # Dashboard application
│   │   └── utils/api.js        # API client
│   └── package.json
├── backend/                     # FastAPI server
│   ├── main.py                 # API endpoints
│   ├── model/
│   │   ├── construction_model.pkl
│   │   └── train_model.py
│   └── requirements.txt
└── start.ps1                    # One-click startup script
```

---

## 🎯 Next Steps

1. **Run the app**: `.\start.ps1`
2. **Visit frontend**: http://localhost:5173
3. **Click "Start Planning Free"** to navigate to dashboard
4. **Try each module**: Cost, Schedule, Risk, Resilience, Blueprint, Location, What-If, Copilot
5. **Check API responses** in browser console (F12 → Network tab)

All features are now connected to the backend API! ✨
