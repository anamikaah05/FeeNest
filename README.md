# FeeNest — Multi-Organization Fee Management System

## Tech Stack
| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| State Management | Zustand |
| Forms | React Hook Form + Zod |
| Backend | Python 3.12 + FastAPI |
| Database | PostgreSQL 15+ |
| ORM | SQLAlchemy (async) |
| Migrations | Alembic |
| Auth | JWT (python-jose) |
| Payment Gateway | Razorpay (Module 3) |

## Project Structure
```
FeeNest/
├── backend/        ← FastAPI API server
├── frontend/       ← React web application
├── docs/           ← PRD and documentation
├── ASSUMPTIONS.md  ← Build assumptions
└── README.md
```

## Module Build Plan
| Module | Status | Contents |
|--------|--------|----------|
| **Module 1** | 🔨 In Progress | Org management, Auth, Users, Members, Groups |
| **Module 2** | ⏳ Pending M1 | Fee types, Fee assignment, Schedules, Dues |
| **Module 3** | ⏳ Pending M2 | Payments, Ledger, Reports, Dashboard |

## Quick Start

### Prerequisites
- Python 3.12+
- Node.js 18+
- PostgreSQL 15+

### Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
pip install -r requirements.txt
cp .env.example .env           # Edit with your DB credentials
alembic upgrade head           # Run migrations
uvicorn app.main:app --reload  # Start server → http://localhost:8000
```

### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env           # Edit API URL if needed
npm run dev                    # Start dev server → http://localhost:5173
```

### API Docs
Once the backend is running:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Default Accounts (after first migration seed)
| Role | Email | Password |
|------|-------|----------|
| Platform Admin | admin@feenest.com | FeeNest@2024! |

> ⚠️ Change the default password immediately in production.

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql+asyncpg://feenest_user:feenest_pass@localhost:5432/feenest_db
SECRET_KEY=your-super-secret-key-change-in-production-min-32-chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
ENVIRONMENT=development
CORS_ORIGINS=["http://localhost:5173"]
```

### Frontend (.env)
```
VITE_API_BASE_URL=http://localhost:8000
```

## Team Workflow (Git)
```
main          ← stable, deployed branch
dev           ← integration branch
feature/M1-*  ← Module 1 feature branches
feature/M2-*  ← Module 2 feature branches
feature/M3-*  ← Module 3 feature branches
```
