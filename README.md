# Inventory OS — Inventory & Order Management System

A full-stack, production-ready Inventory & Order Management System built with **FastAPI**, **React**, and **PostgreSQL**, fully containerized with **Docker**.

---

## Live Links

| Resource | URL |
|---|---|
| Frontend Hosted URL | https://inventory-order-management-system-u791.onrender.com |
| Backend API Hosted URL | https://inventory-backend-aqcd.onrender.com |
| Backend Docker Hub Image | https://hub.docker.com/r/sucharitapal04/inventory-backend |
| GitHub Repository | https://github.com/sucharita-pal-04/-Inventory-Order-Management-System |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.12, FastAPI |
| Frontend | React 18 |
| Database | PostgreSQL 16 |
| Containerization | Docker + Docker Compose |
| Web Server | Nginx (frontend) |

---

## Features

- **Product Management** — CRUD with SKU uniqueness enforcement, negative-quantity prevention
- **Customer Management** — Create/list/delete with unique email validation
- **Order Management** — Create orders with automatic stock reduction, cancel with stock restore, total auto-calculated
- **Dashboard** — Stats overview + low stock alerts (≤10 units)
- **Business Logic** — All validation server-side with proper HTTP status codes

---

## Project Structure

```
inventory-system/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   └── database.py        # DB connection & session
│   │   ├── models/
│   │   │   └── models.py          # SQLAlchemy ORM models
│   │   ├── schemas/
│   │   │   └── schemas.py         # Pydantic validation schemas
│   │   ├── routers/
│   │   │   ├── products.py        # Product endpoints
│   │   │   ├── customers.py       # Customer endpoints
│   │   │   ├── orders.py          # Order endpoints
│   │   │   └── dashboard.py       # Dashboard stats
│   │   └── main.py                # FastAPI app + CORS
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .dockerignore
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   ├── Products.js
│   │   │   ├── Customers.js
│   │   │   └── Orders.js
│   │   ├── services/
│   │   │   └── api.js             # Axios API layer
│   │   ├── App.js                 # Router + Sidebar
│   │   ├── index.js
│   │   └── index.css              # Global styles
│   ├── public/index.html
│   ├── nginx.conf
│   ├── Dockerfile
│   └── .dockerignore
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## Quick Start (Docker)

### 1. Clone & configure

```bash
git clone <your-repo-url>
cd inventory-system
cp .env.example .env
# Edit .env with your preferred passwords
```

### 2. Build & run

```bash
docker-compose up --build
```

### 3. Access

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |

---

## API Reference

### Products — `/products`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/products/` | Create product |
| GET | `/products/` | List all products |
| GET | `/products/{id}` | Get product by ID |
| PUT | `/products/{id}` | Update product |
| DELETE | `/products/{id}` | Delete product |

**Product fields:** `name`, `sku` (unique), `price`, `quantity`, `description`

### Customers — `/customers`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/customers/` | Create customer |
| GET | `/customers/` | List all customers |
| GET | `/customers/{id}` | Get customer by ID |
| DELETE | `/customers/{id}` | Delete customer |

**Customer fields:** `full_name`, `email` (unique), `phone`

### Orders — `/orders`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/orders/` | Create order (reduces stock) |
| GET | `/orders/` | List all orders |
| GET | `/orders/{id}` | Get order details |
| DELETE | `/orders/{id}` | Cancel order (restores stock) |

**Order payload:**
```json
{
  "customer_id": 1,
  "items": [
    { "product_id": 1, "quantity": 2 },
    { "product_id": 3, "quantity": 1 }
  ]
}
```

### Dashboard — `/dashboard`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard/` | Stats + low stock products |

---

## Business Rules

- Product SKU must be unique
- Customer email must be unique
- Product quantity cannot be negative
- Orders fail if stock is insufficient
- Creating an order automatically reduces stock
- Cancelling an order restores stock
- Order total is calculated server-side (not trusted from client)

---

## Deployment Guide

### Backend → Render

1. Push code to GitHub
2. Create new **Web Service** on [render.com](https://render.com)
3. Connect your GitHub repo, set root directory to `backend/`
4. Build command: `pip install -r requirements.txt`
5. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
6. Add environment variable: `DATABASE_URL` (from Render PostgreSQL add-on)

### Frontend → Vercel

1. Create new project on [vercel.com](https://vercel.com)
2. Connect repo, set root to `frontend/`
3. Add environment variable: `REACT_APP_API_URL=https://your-backend.onrender.com`
4. Deploy

### Docker Hub

```bash
# Build and push backend image
cd backend
docker build -t yourdockerhub/inventory-backend:latest .
docker push yourdockerhub/inventory-backend:latest
```

---

## Development (without Docker)

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/inventory_db
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
REACT_APP_API_URL=http://localhost:8000 npm start
```

---

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `POSTGRES_USER` | PostgreSQL user | `postgres` |
| `POSTGRES_PASSWORD` | PostgreSQL password | `postgres` |
| `POSTGRES_DB` | Database name | `inventory_db` |
| `DATABASE_URL` | Full DB connection string | auto-built |
| `REACT_APP_API_URL` | Backend API URL for frontend | `http://localhost:8000` |
