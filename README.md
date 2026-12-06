# Kisaan ki Mandi

Kisaan ki Mandi is a government-regulated digital mandi that lets **farmers sell their harvest directly to government (FCI / state agency) and private dealers** — at or above the Minimum Support Price (MSP), with no middlemen.

It ships as one codebase that runs as a **web app (deployed on Vercel)** and as an **Android / iOS app** (Expo / React Native), backed by a **Django REST API**.

## Features

**Farmers**
- Register in 3 quick steps (details → role → ID & password) and log in with a Kisaan ID
- List crops for sale from the official MSP list, choosing who can buy (Govt / Private / Both), with a live "value at MSP" estimate
- Compare incoming offers (shows how far above MSP each one is) and accept or decline them
- Track every deal: Accepted → Delivered → Paid, with the dealer's phone number

**Dealers (government & private)**
- Marketplace of open lots in their city (or all cities), filterable by crop
- Government dealers procure at MSP; private traders can offer MSP or more (enforced by the API)
- Withdraw pending offers, mark deals delivered and record payment
- Storage meter: warehouse capacity vs stored and incoming stock

**Platform**
- Accepting an offer marks the lot sold and auto-declines competing offers (atomic)
- Hashed passwords (legacy plaintext passwords are upgraded on login) and signed, expiring API tokens
- Role- and ownership-based permissions on every endpoint
- Responsive UI: phone, tablet and desktop layouts; live refresh every 15 s
- Demo accounts and sample data (toggle with `SEED_DEMO`)

## Demo accounts

| Role | ID | Password |
| --- | --- | --- |
| Farmer | `KISAAN001` | `kisaan123` |
| Government dealer | `FCI001` | `dealer123` |
| Private trader | `TRADER001` | `dealer123` |

The login screen has one-tap buttons for these when demo data is enabled.

## Tech stack

| Layer | Tech |
| --- | --- |
| App (web + mobile) | Expo SDK 50, React Native 0.73, react-native-web, React Native Paper (Material 3), React Navigation, SWR, axios |
| API | Django 5.2, Django REST Framework 3.16 |
| Database | PostgreSQL via `DATABASE_URL` (Neon / Vercel Postgres / Supabase), SQLite fallback |
| Hosting | Vercel: static web app on the CDN + Django as a Python serverless function |

## Project structure

```
api/index.py              Vercel serverless entrypoint (WSGI app)
Fci/                      Django project (settings, urls, cold-start bootstrap)
Fci_App/
  models/                 User, Crop (MSP), Crop_register (listing), Transaction (offer/deal)
  serializers/ views/     REST API
  authentication.py       Signed token auth
  migrations/             Schema + MSP crop list seed
  management/commands/    seed_demo
  tests.py                API tests (auth, permissions, full deal lifecycle)
frontend/
  App.js                  Providers + auth-aware navigation (URLs: /login, /register, /farmer, /dealer)
  pages/                  Welcome, Login, Register, FarmerDashboard, DealerDashboard
  components/             Cards, sheets, header, storage meter, UI primitives
  lib/                    API client, auth context, data hooks, theme, formatting
vercel.json               Build + routing for Vercel
```

## Run locally

Backend (Python 3.11+):

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo        # optional demo accounts + sample data
python manage.py runserver        # API at http://localhost:8000/api/
```

Web / mobile app (Node 18+):

```bash
cd frontend
npm install
npm run web                       # Expo dev server; talks to http://localhost:8000/api/
```

For a phone or emulator, set `EXPO_PUBLIC_API_URL=http://<your-computer-ip>:8000/api/` and run `npm start`.

All-in-one: run `npm run build:web` in `frontend/`, then `python manage.py runserver` serves the built app at http://localhost:8000.

Tests: `python manage.py test Fci_App`

## Deploy to Vercel

1. Import this repository in Vercel (**Add New → Project**). Keep the root directory as the repo root; `vercel.json` already sets the build (`frontend` → `frontend/dist`) and the Python API function.
2. **Add a database (recommended):** in the project, open **Storage → Create Database → Neon (Postgres)** and connect it. This sets `DATABASE_URL`, and tables are created automatically on the first request.
3. Under **Settings → Environment Variables**, add `DJANGO_SECRET_KEY` (any long random string).
4. Deploy. The app is served at `/`, the API at `/api/`, and the Django admin at `/admin/`.

Without a database the app still runs, but uses a temporary SQLite file per serverless instance: data resets on cold starts and may differ between instances. Use it only for a quick look.

Environment variables (see `.env.example`):

| Variable | Default | Purpose |
| --- | --- | --- |
| `DJANGO_SECRET_KEY` | dev key | Signs sessions and API tokens; **set it in production** |
| `DATABASE_URL` / `POSTGRES_URL` | – | Postgres connection string |
| `DJANGO_DEBUG` | off on Vercel | Debug mode |
| `AUTO_MIGRATE` | on on Vercel | Run migrations on cold start |
| `SEED_DEMO` | on | Create the demo accounts and sample data |
| `ALLOWED_HOSTS` | `*` | Comma-separated hostnames |
| `DJANGO_SUPERUSER_USERNAME` / `DJANGO_SUPERUSER_PASSWORD` / `DJANGO_SUPERUSER_EMAIL` | – | If set, the Django admin account is created on startup (only when it does not exist yet) |

### Admin panel

Crops, MSP values, users, listings and deals are managed at `/admin/`. To create the admin account on Vercel, add `DJANGO_SUPERUSER_USERNAME` and `DJANGO_SUPERUSER_PASSWORD` (and optionally `DJANGO_SUPERUSER_EMAIL`) under **Settings → Environment Variables**, then redeploy. Changing these variables later does not change an existing account; change the password from the admin itself. Locally, use `python manage.py createsuperuser`.

## API overview

All endpoints are under `/api/` (the legacy `/fci/` prefix also works). Send `Authorization: Token <token>` after logging in.

| Method & path | Who | Description |
| --- | --- | --- |
| `POST auth/register/` | anyone | Create account, returns `{token, user}` |
| `POST auth/login/` | anyone | `{id, password}` → `{token, user}` |
| `GET/PATCH auth/me/` | user | Own profile (city, phone, storage capacity…) |
| `GET crops/` | anyone | Crops with MSP (₹/quintal) |
| `GET listings/` | user | Farmer: own listings. Dealer: open lots for their type (`?city=`, `?crop=`) |
| `POST listings/` | farmer | `{name, quantity, dealer_type: g/p/b}` |
| `DELETE listings/{id}/` | owner | Withdraw listing (declines pending offers) |
| `GET transactions/` | user | Own offers and deals (`?status=`) |
| `POST transactions/` | dealer | `{crop_register, price}` make an offer |
| `PATCH transactions/{id}/` | party | `{status}`: farmer → `deal_done`/`rejected`; dealer → `cancelled`/`delivered`/`payment_done` |
| `GET health/` | anyone | Status, database type, demo flag |

Quantities are in quintals (1 qtl = 100 kg) and prices in ₹ per quintal. The MSP list in the seed migration uses the Government of India rates for Kharif 2024-25 and Rabi 2025-26; update them from the admin when new rates are announced.
