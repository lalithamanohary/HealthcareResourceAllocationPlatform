# Data Science Enabled Healthcare Resource Allocation Platform

Complete full-stack healthcare system with:
- JWT auth + RBAC (`admin`, `doctor`, `patient`)
- Hospital resource tracking (beds, ICU, staff)
- Patient and emergency management
- ML microservice integration:
  - LSTM-based patient inflow forecasting
  - Decision Tree emergency severity classification
- Live dashboard charts and alerts

## 1) Folder Structure

```text
Healthcare Resource Allocation Platform/
├─ backend/
│  ├─ .env.example
│  ├─ package.json
│  └─ src/
│     ├─ app.js
│     ├─ server.js
│     ├─ config/
│     │  └─ db.js
│     ├─ controllers/
│     │  ├─ authController.js
│     │  ├─ emergencyController.js
│     │  ├─ patientController.js
│     │  ├─ predictController.js
│     │  └─ resourceController.js
│     ├─ middleware/
│     │  ├─ asyncHandler.js
│     │  ├─ auth.js
│     │  ├─ errorHandler.js
│     │  └─ validateRequest.js
│     ├─ models/
│     │  ├─ Emergency.js
│     │  ├─ Patient.js
│     │  ├─ Prediction.js
│     │  ├─ Resource.js
│     │  └─ User.js
│     ├─ routes/
│     │  ├─ authRoutes.js
│     │  ├─ emergencyRoutes.js
│     │  ├─ patientRoutes.js
│     │  ├─ predictRoutes.js
│     │  └─ resourceRoutes.js
│     ├─ seed/
│     │  └─ seedData.js
│     └─ services/
│        └─ mlService.js
├─ frontend/
│  ├─ .env.example
│  ├─ index.html
│  ├─ package.json
│  ├─ postcss.config.js
│  ├─ tailwind.config.js
│  ├─ vite.config.js
│  └─ src/
│     ├─ App.jsx
│     ├─ index.css
│     ├─ main.jsx
│     ├─ components/
│     │  ├─ AlertBanner.jsx
│     │  ├─ KpiCard.jsx
│     │  ├─ Navbar.jsx
│     │  └─ ProtectedRoute.jsx
│     ├─ context/
│     │  └─ AuthContext.jsx
│     ├─ pages/
│     │  ├─ Dashboard.jsx
│     │  ├─ Emergency.jsx
│     │  ├─ Login.jsx
│     │  ├─ Patients.jsx
│     │  └─ Register.jsx
│     └─ services/
│        └─ api.js
├─ ml-service/
│  ├─ app.py
│  ├─ requirements.txt
│  ├─ models/
│  └─ utils/
├─ sample-data/
│  └─ sample-payloads.json
├─ docker-compose.yml
└─ README.md
```

## 2) API Coverage

Implemented exactly as requested:
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/patients`
- `POST /api/patients`
- `PUT /api/patients/:id`
- `DELETE /api/patients/:id`
- `GET /api/resources`
- `PUT /api/resources`
- `GET /api/emergency`
- `POST /api/emergency`
- `GET /api/predict`
- `POST /api/predict`

ML service:
- `POST /predict-demand` (LSTM)
- `POST /classify-emergency` (Decision Tree)

## 3) Database Design (Mongoose)

Collections implemented:
- `users`
- `patients`
- `resources`
- `emergency`
- `predictions`

All required fields from your schema are included, with optional additions for ML metadata in `emergency` (`vitals`, `confidence`).

## 4) Setup Instructions

### Prerequisites
- Node.js 18+
- Python 3.10+
- MongoDB running locally on `mongodb://127.0.0.1:27017`
  - Optional: `docker compose up -d` (from repo root)

### Backend

```bash
cd backend
npm install
```

PowerShell:
```powershell
Copy-Item .env.example .env
```

Start backend:
```bash
npm run dev
```

Seed sample data:
```bash
npm run seed
```

### ML Service

```bash
cd ml-service
python -m venv .venv
```

PowerShell:
```powershell
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
```

PowerShell:
```powershell
Copy-Item .env.example .env
npm run dev
```

Frontend runs on `http://localhost:5173`.

## 5) Sample Credentials

After running `npm run seed` in `backend`:
- Admin: `admin@healthcare.com` / `Admin@123`
- Doctor: `doctor@healthcare.com` / `Doctor@123`
- Patient: `patient@healthcare.com` / `Patient@123`

## 6) Dashboard Features Delivered

- Real-time polling every 15s
- KPI cards (Beds, ICU, Staff, Active Patients)
- Line chart: patient demand trend
- Bar chart: bed and ICU utilization
- Alerts for:
  - low bed threshold
  - ICU full
  - high emergency events
  - predicted demand overflow

## 7) Security Implemented

- Password hashing with `bcryptjs`
- JWT token auth
- Role-based access control middleware
- Request validation and centralized error handling

## 8) Notes

- Backend gracefully falls back to heuristic predictions/classification if ML service is unreachable.
- `sample-data/sample-payloads.json` contains request examples for API testing tools.

