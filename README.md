# Online Shop

A Django and Next.js e-commerce application for small and medium-sized online businesses. It provides a storefront and backend foundation for product discovery, ordering, customer accounts, and owner operations. The product direction is an internationally polished, revenue-focused experience.

## Current status

The owner reports that the storefront, hierarchical categories, cash-on-delivery checkout, customer accounts, and owner dashboard have been verified. Stage 6 provides an optional mounting slot for an external SaaS widget. Stage 7 provides deployment settings and repeatable demo data. See [AGENTS.md](AGENTS.md) for the stage tracker and implementation notes.

The database engine is PostgreSQL. Django defaults to the database name `django_shop`. Database credentials and other local settings belong in `backend/.env`, which is required for local setup when environment defaults are insufficient. Do not commit `.env` or put secret values in this README.

## Project layout

```text
backend/
  config/                 Django settings, root URL configuration, ASGI/WSGI
  shop/                   Category, product, and order models; API; admin; migrations
  media/                  Local uploaded images during development
  manage.py               Django management commands
  requirements.txt        Python packages
  .env                    Local secrets and environment configuration (not committed)
frontend/
  src/app/                Next.js App Router pages and global CSS
  src/components/         Shared UI components and application providers
  src/context/            Cart and authentication state
  src/lib/                Backend API helpers and shop configuration
  public/                 Static frontend assets
```

The browser frontend calls Django REST Framework at `http://127.0.0.1:8000/api` by default. Set `NEXT_PUBLIC_API_BASE_URL` in the frontend environment to use another API base URL. Django's local CORS fallback permits `localhost:3000` and `127.0.0.1:3000`. Production hosts and origins must be set through environment variables.

## Run the backend

Use Python 3.12 or a compatible Python version and PostgreSQL. Create/configure the PostgreSQL database and local environment values in `backend/.env` as needed. Do not share that file.

From the repository root in PowerShell:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

The backend runs at `http://127.0.0.1:8000`. The Django admin is at `http://127.0.0.1:8000/admin/`. Create an admin account with `python manage.py createsuperuser` if needed.

If the virtual environment has not been created yet, create it first with `python -m venv .venv` from inside `backend`.

## Run the frontend

In a second terminal, from the repository root:

```powershell
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:3000`. To point it at a different backend, configure `NEXT_PUBLIC_API_BASE_URL`, for example `http://127.0.0.1:8000/api`, in the frontend environment before starting Next.js.

## Main API routes

- `GET /api/categories/` — list categories.
- `GET /api/products/` — list products; supports `search` and `category` query parameters.
- `GET /api/products/<id>/` — retrieve a product.
- `POST /api/orders/` — place a cash-on-delivery order; backend checks stock.
- `GET /api/orders/` — retrieve the authenticated customer's orders (staff can see all orders).
- `POST /api/auth/signup/`, `POST /api/auth/login/`, `GET /api/auth/me/` — account and token endpoints.

## Deployment preparation

The application is not deployed by this repository. Choose a PostgreSQL provider, a backend host, a frontend host, and persistent storage for uploaded media before going live.

The backend runs from `backend/` with Django and Gunicorn. The frontend runs from `frontend/` with Next.js. PostgreSQL stores application data. Uploaded product, category, shop logo, and other media files live under Django `MEDIA_ROOT`. Production must mount a persistent volume at that path or configure compatible object storage. WhiteNoise serves collected static files. It does not replace persistent media storage.

Install backend packages, apply migrations, collect static files, and start Gunicorn from the `backend/` directory.

```powershell
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py collectstatic --noinput
gunicorn config.wsgi:application --bind 0.0.0.0:8000
```

Build and start the frontend from the `frontend/` directory.

```powershell
npm ci
npm run build
npm run start
```

Set these environment variable names in the hosting platform. Keep their values out of Git and documentation.

| Area | Variable names |
|---|---|
| Django | `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `TIME_ZONE` |
| Database | `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` |
| Browser access | `CORS_ALLOWED_ORIGINS` |
| Static and media URLs | `STATIC_URL`, `MEDIA_URL` |
| Next.js backend connection | `NEXT_PUBLIC_API_BASE_URL` |

`ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS` and other comma-separated values accept comma-separated entries. Local development keeps safe localhost fallbacks. Production should disable `DEBUG`, set the public backend host in `ALLOWED_HOSTS`, and set the exact frontend origin in `CORS_ALLOWED_ORIGINS`.

## Demo data

From the `backend/` directory, with the backend virtual environment active, run:

```powershell
python manage.py seed_demo_shop
```

The command creates four major categories, eight child categories, and twelve products with prices, old prices, stock counts, and descriptions. It uses `get_or_create` and `update_or_create`, so running it again refreshes the same demo records without duplicating them. It does not delete existing products, categories, orders, users, or images. Demo products intentionally have no images.

## Product direction

Use a light/white storefront with deep green as the primary color and amber as the accent. The owner dashboard should be light with a dark left navigation. Dark mode is not in scope. Categories should support a major category and child categories. Product and category images must be served from this application's own server; do not use external image URLs. A chatbot will be provided later by a separate SaaS service through a JavaScript widget, so this website should only provide a mounting slot.

