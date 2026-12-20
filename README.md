# Healthcare Resource Allocation Platform

A Node.js/Express + MongoDB backend for a healthcare resource allocation system, with JWT authentication, role-based access control, and optional integration points for an ML prediction service. The repository also includes frontend-oriented React/Vite files in `src/` (mixed with backend code in this snapshot).

## Project Goal
Help healthcare teams manage core hospital operations (patients, beds, doctors, nurses, appointments, emergencies, and resources) through a secure API that can power a dashboard.

## Key Features
- JWT authentication and role-based access control (`admin`, `doctor`, `patient`)
- Patient and medical record management APIs
- Bed, doctor, nurse, and resource management
- Appointment and emergency tracking
- Prediction endpoint integration (for external ML service)
- MongoDB persistence via Mongoose
- Seed scripts for demo data

## Tech Stack
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **Auth/Security:** JWT, bcryptjs, Helmet, CORS
- **Frontend (present in repo):** React + Vite-style source files (mixed in `src/`)
- **Tooling:** Nodemon, Docker Compose (MongoDB service)

## Project Structure (actual)
```text
HealthcareResourceAllocationPlatform/
├── src/                      # Backend + frontend source files (mixed in this repo snapshot)
│   ├── server.js             # Backend entry point
│   ├── app.js                # Express app setup
│   ├── config/               # DB config
│   ├── controllers/          # API controllers
│   ├── middleware/           # Auth/validation/error handling
│   ├── models/               # Mongoose models
│   ├── routes/               # Express routes
│   ├── seed/                 # Seed scripts
│   ├── services/             # API/ML service helpers
│   ├── pages/                # React pages
│   ├── components/           # React components
│   └── context/              # React auth/context
├── sample-data/              # Sample payloads
├── .env.example              # Environment variable template
├── docker-compose.yml        # MongoDB container
├── package.json              # Backend scripts/dependencies
├── index.html                # Frontend HTML entry
└── README.md
```

> Note: This repository snapshot mixes backend and frontend files under `src/` and does not include a separate `ml-service/` folder. The README reflects the actual layout.

## Setup & Run
### Prerequisites
- Node.js 18+ and npm
- MongoDB (local install) **or** Docker

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Create a local `.env` file from `.env.example` and update values as needed:

```bash
# Windows PowerShell
Copy-Item .env.example .env

# macOS/Linux
cp .env.example .env
```

Important variables:
- `MONGO_URI` – MongoDB connection string
- `JWT_SECRET` – secret for signing JWTs (set a strong value locally)
- `ML_SERVICE_URL` – optional external ML service URL
- `CORS_ORIGIN` – frontend origin

### 3. Start MongoDB (optional via Docker)
```bash
docker compose up -d
```

### 4. Seed demo data (optional)
```bash
npm run seed
# or
npm run seed:demo
```

### 5. Run the backend
```bash
npm run dev
```

Backend runs on `http://localhost:5000` by default (or `PORT` from `.env`).

## API Overview
Base URL: `http://localhost:5000/api`

Common endpoint groups (see `src/routes/` for full details):
- `/auth` – register/login
- `/patients` – patient CRUD
- `/resources` – resource management
- `/beds` – bed management
- `/doctors`, `/nurses` – staff management
- `/appointments` – appointments
- `/emergency` – emergency cases
- `/medical-records` – records
- `/predict` – prediction endpoints (ML integration)

## Workflow
```mermaid
flowchart LR
    A[User / Frontend Client] --> B[Express API Routes]
    B --> C[Auth & Validation Middleware]
    C --> D[Controllers]
    D --> E[(MongoDB via Mongoose)]
    D --> F[Optional ML Service]
    F --> D
    D --> G[JSON Response to Client]
```

## Security & Hygiene Notes
- Do **not** commit `.env` files or secrets.
- Rotate/change any secrets that were ever exposed.
- This repo snapshot should be further split into `backend/` and `frontend/` packages for a production-ready setup.

## Next Improvements (recommended)
- Split frontend/backend into separate folders with their own `package.json` files
- Add automated tests (API + UI)
- Add request schema validation coverage for all endpoints
- Add CI lint/test workflow
