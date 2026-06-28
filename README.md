# Inventory & Order Management System

A production-ready full-stack inventory and order management application built for the technical assessment.

## Tech Stack

- Backend: Python, FastAPI, SQLAlchemy
- Frontend: React, Vite
- Database: PostgreSQL
- Containers: Docker, Docker Compose
- Version control: Git

## Features

- Product CRUD with unique SKU validation
- Customer CRUD with unique email validation
- Order creation and cancellation
- Automatic inventory deduction when orders are created
- Automatic inventory restoration when orders are deleted
- Backend-calculated order totals
- Responsive dashboard with low-stock summary
- Form validation, success messages, and API error handling

## Project Structure

```text
.
├── backend/
│   ├── app/
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
├── .dockerignore
├── .env.example
└── README.md
```

## Local Development With Docker

1. Copy environment defaults:

```bash
cp .env.example .env
```

2. Start the full stack:

```bash
docker compose up --build
```

3. Open the services:

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API docs: http://localhost:8000/docs

## API Endpoints

### Products

- `POST /products`
- `GET /products`
- `GET /products/{id}`
- `PUT /products/{id}`
- `DELETE /products/{id}`

### Customers

- `POST /customers`
- `GET /customers`
- `GET /customers/{id}`
- `DELETE /customers/{id}`

### Orders

- `POST /orders`
- `GET /orders`
- `GET /orders/{id}`
- `DELETE /orders/{id}`

### Dashboard

- `GET /dashboard`
- `GET /health`

## Deployment Notes

### Backend on Render

1. Create a PostgreSQL database on Render.
2. Create a Web Service connected to this repository.
3. Use `backend/Dockerfile`.
4. Set environment variables:
   - `DATABASE_URL`
   - `CORS_ORIGINS`
5. Deploy and confirm `/health` returns `{"status":"ok"}`.

### Frontend on Vercel or Netlify

1. Set the frontend root directory to `frontend`.
2. Build command: `pnpm run build`
3. Output directory: `dist`
4. Set environment variable:
   - `VITE_API_URL=https://your-backend-url`

### Docker Hub Backend Image

Build and push the backend image:

```bash
docker build -t your-dockerhub-username/inventory-backend:latest ./backend
docker push your-dockerhub-username/inventory-backend:latest
```

## Submission Checklist

- GitHub repository link
- Docker Hub backend image link
- Live frontend deployment URL
- Live backend API URL
# Ethara-ai-assignment
