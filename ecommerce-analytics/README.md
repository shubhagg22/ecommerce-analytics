# E-Commerce Analytics Platform

[![CI](https://github.com/YOUR_USERNAME/ecommerce-analytics/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/ecommerce-analytics/actions/workflows/ci.yml)

Real-time e-commerce analytics dashboard built with **Django · Angular 17 · PostgreSQL · Redis · Celery · Docker · Kubernetes**.

---

## Features

- **JWT authentication** — login, register, role-based access (admin / analyst / viewer)
- **Analytics dashboard** — KPI cards, revenue line chart, top products bar chart, order status doughnut
- **Live order feed** — WebSocket-powered real-time order stream via Django Channels + Redis
- **Celery background tasks** — simulates live orders every 15 seconds automatically
- **Full REST API** — DRF with pagination, filtering, ordering on all resources
- **Docker Compose** — one command to run the entire stack locally
- **Kubernetes manifests** — ready for minikube with HPA autoscaling on Django pods

---

## Quick start (Docker Compose)

**Prerequisites:** [Docker Desktop](https://www.docker.com/products/docker-desktop) (includes Docker + Compose)

```bash
git clone https://github.com/YOUR_USERNAME/ecommerce-analytics.git
cd ecommerce-analytics
docker compose up --build
```

First run takes 5–10 minutes (downloads images, installs packages, seeds data).

**Open:** http://localhost  
**Login:** `admin@demo.com` / `admin1234`

The dashboard auto-populates with 300 fake orders and shows live order events every 15 seconds.

---

## Architecture

```
┌─────────────────────────────────────────────┐
│  Angular 17  (nginx :80)                    │
│  Dashboard · Orders · Products · Customers  │
└────────────────────┬────────────────────────┘
                     │ REST + WebSocket
┌────────────────────▼────────────────────────┐
│  Django 4.2 + DRF + Channels  (:8000)       │
│  JWT auth · Analytics API · WS consumer     │
└──────┬──────────────────────┬───────────────┘
       │                      │
┌──────▼──────┐     ┌─────────▼──────────────┐
│ PostgreSQL  │     │  Redis                 │
│ (data)      │     │  Celery broker + cache │
└─────────────┘     └──────────┬─────────────┘
                               │
                    ┌──────────▼─────────────┐
                    │  Celery Worker + Beat  │
                    │  simulate_live_order   │
                    │  every 15 seconds      │
                    └────────────────────────┘
```

---

## API reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/token/` | Login → JWT tokens |
| POST | `/api/token/refresh/` | Refresh access token |
| POST | `/api/users/register/` | Register new user |
| GET | `/api/users/me/` | Current user profile |
| GET | `/api/analytics/kpi/` | Revenue, orders, customers KPIs |
| GET | `/api/analytics/revenue/` | Revenue chart data |
| GET | `/api/analytics/top-products/` | Top products by revenue |
| GET | `/api/analytics/order-status/` | Order status distribution |
| GET | `/api/analytics/recent-orders/` | 10 most recent orders |
| CRUD | `/api/orders/orders/` | Orders resource |
| CRUD | `/api/orders/products/` | Products resource |
| CRUD | `/api/orders/customers/` | Customers resource |
| WS | `ws://host/ws/orders/` | Live order feed |

---

## Minikube (Kubernetes)

```bash
minikube start --cpus=4 --memory=4096
minikube addons enable ingress metrics-server
eval $(minikube docker-env)

docker build -t ecommerce-django:latest ./backend
docker build -t ecommerce-frontend:latest ./frontend

kubectl apply -f k8s/
echo "$(minikube ip)  ecommerce.local" | sudo tee -a /etc/hosts

# Open http://ecommerce.local
```

---

## Development

See [CONTRIBUTING.md](CONTRIBUTING.md) for branch strategy, commit conventions, and local test setup.

```bash
# Run backend tests
docker compose exec django python manage.py test users orders analytics

# Trigger a live order manually
docker compose exec django python manage.py shell -c \
  "from analytics.tasks import simulate_live_order; simulate_live_order()"

# Reset and reseed the database
docker compose down -v && docker compose up --build
```

---

## Tech stack

| Layer | Technology |
|-------|-----------|
| Frontend | Angular 17 (standalone), Chart.js, ng2-charts |
| Backend | Django 4.2, Django REST Framework, Django Channels |
| Auth | JWT via djangorestframework-simplejwt |
| Database | PostgreSQL 15 |
| Cache / Broker | Redis 7 |
| Task queue | Celery 5 + django-celery-beat |
| WebSocket | Django Channels 4 + channels-redis |
| Container | Docker, Docker Compose |
| Orchestration | Kubernetes (minikube), HPA |
| CI/CD | GitHub Actions |
