# AI Contributor Instructions

## Project purpose

This repository contains a sellable e-commerce software product intended for small and medium-sized online businesses. The product should be compelling to business owners, use an internationally polished design, and prioritize revenue-driving customer journeys.

The existing core is Django + Next.js. The owner reports that the home page, search, category filtering, product detail, cart, cash-on-delivery checkout, login, my orders, mobile menu, Django owner admin, REST API, token authentication, and stock checks have been verified. Treat that as reported project status; inspect the relevant code before changing it.

## Current implementation

- Backend: Django project `config` and app `shop`; Django REST Framework APIs; PostgreSQL configured with database name `django_shop` by default; Django admin at `/admin/`.
- Frontend: Next.js App Router with routes under `frontend/src/app` and shared components, contexts, and API helpers under `frontend/src`.
- The frontend calls the backend at `http://127.0.0.1:8000/api` by default. Set `NEXT_PUBLIC_API_BASE_URL` to override it. Django CORS currently allows the local frontend origins on port 3000.
- Product and category images are Django `ImageField` files served from backend `media/` during development. Use files hosted by this application; do not use external image URLs.
- Authentication uses Django REST Framework token authentication. Cart and token state are stored in browser local storage.
- The Django admin manages categories, products, and orders. It is not an owner-facing analytics dashboard.
- The current category model is flat. Parent/child categories such as Electronics > Mobile and Clothing > Shirt are a future requirement, not an existing capability.
- The current storefront is a functional baseline, not the finished visual direction. The intended storefront is light/white with deep green primary and amber accents. The intended owner dashboard is light with a dark left navigation. Do not add dark mode now.
- Do not build a chatbot inside this website. Reserve a clear widget integration slot for a future JavaScript widget supplied by a separate SaaS service.

## Repository map

```text
backend/
  config/                 Django settings, root URLs, ASGI and WSGI
  shop/                   E-commerce models, API, serializers, admin and migrations
  media/                  Uploaded product/category image files (local development)
  manage.py               Django management entry point
  requirements.txt        Python dependencies
  .env                    Local configuration; never read, print, copy, or commit
frontend/
  src/app/                Next.js pages and global styles
  src/components/         Reusable UI and providers
  src/context/            Shared cart and authentication state
  src/lib/                API client and shop configuration
  public/                 Frontend static assets
```

Keep the frontend structure in `src/app`, `src/components`, `src/lib`, and `src/context`. Do not relocate or replace these responsibilities with a different structure.

## Working rules and boundaries

1. Keep source code, comments, documentation, and user-facing copy in English.
2. Never open or read `backend/.env`; never expose secrets in source, documentation, logs, or Git.
3. Do not put credentials, tokens, private keys, or production configuration in tracked files. Refer to environment variables and local `.env` setup without documenting secret values.
4. Keep all product images on this application's own server. Do not add externally hosted image links.
5. Preserve the existing Django + Next.js integration and the frontend folder responsibilities above.
6. Maintain the light storefront, deep green primary, amber accent, and light dashboard with dark left navigation. Dark mode is out of scope.
7. Model categories as major and child categories when that stage is implemented.
8. Keep chatbot behavior external: this repository only gets a widget mounting slot for a separately hosted SaaS JavaScript widget.
9. Before claiming a capability exists, inspect the corresponding implementation. Record gaps rather than silently treating requirements as completed.

## Seven-stage plan and tracker

The owner reports that the listed core shopping and account flows have been checked. That report does not mean the visual redesign or every planned stage is complete. The repository currently reflects a basic functional baseline; the detailed design and owner-facing work remain.

| # | Stage | Status | Notes |
|---|---|---|---|
| 1 | Storefront design | Complete | Deep green and amber storefront design is implemented for desktop and mobile, including responsive navigation, hero, category chips, product cards, service promises, and footer. Search and category filtering were verified against a temporary SQLite-backed local Django API because PostgreSQL was unavailable; `backend/.env` was not read. Browser-side cart/auth state could not be confirmed in the isolated browser because its `localStorage` API is unavailable; the existing cart/auth logic was left unchanged. |
| 2 | Category system | Complete | Added one-level parent/child categories, parent-aware API serialization and filtering, price ordering, and in-stock filtering. Preserved Clothing and Electronics and placed existing demo products under Shirt, Pant, Mobile, and TV. Fixed uncached category reads by moving the header fetch into a server component behind Suspense with a same-size header fallback, and wrapped category page data reads in Suspense. Home and category pages rendered without a Blocking Route overlay; desktop category dropdown and mobile hamburger subcategories were opened and checked. Targeted ESLint and TypeScript checks passed. |
| 3 | Product page, cart, and checkout design | Complete | The owner confirmed this stage is complete. Mobile routes, cart quantity changes, guest COD checkout (test order #7), signup and My Orders were checked. ESLint and TypeScript passed. Explicit login and desktop screenshots were not verified in the earlier session. |
| 4 | Owner backend settings | Complete (owner reported) | The owner reports successful PostgreSQL migrations and a 200 settings response. The earlier temporary SQLite order #1 verified Tk 200 + Tk 60 delivery = Tk 260. Staff API editing and its tests were not completed in the earlier session. |
| 5 | Owner dashboard | Complete | Added `/owner`, staff-aware `is_staff` user data, the overview endpoint, staff writes for categories and order status, product CRUD through the existing API, settings save integration, Bangladesh timezone handling, and a storefront-free owner shell. Guest/customer route blocking was checked in desktop and mobile browser views. The owner has verified the staff dashboard and mutation flow. |
| 6 | Chatbot widget slot | Complete | Added the optional `ShopSettings.widget_script_url` field, owner settings input, and a storefront-only external script mounting slot. Empty values render nothing. The owner can apply migration `cd backend; .venv\\Scripts\\python.exe manage.py migrate` before using the field. The owner dashboard is excluded from widget loading. |
| 7 | Demo data and deployment preparation | Complete | Added environment-driven production settings, WhiteNoise static handling, Gunicorn and WhiteNoise requirements, deployment documentation, persistent media guidance, and the repeatable `seed_demo_shop` command. Desktop route smoke checks reached the planned routes and a compact mobile owner view was inspected. The final browser console showed connection-refused messages because the local backend was stopped. No live deployment was performed. |

Current focus: Plan complete. All seven planned stages are documented as complete. Update this tracker when repository evidence shows a stage has changed; keep status claims precise.

## Backend API outline

- `/admin/`: Django admin.
- `/api/categories/`: read-only categories.
- `/api/products/`: product list/detail, search, ordering, and category filter.
- `/api/orders/`: create an order and retrieve authenticated orders; order creation checks active products and stock.
- `/api/auth/signup/`, `/api/auth/login/`, `/api/auth/me/`: token-based account endpoints.

