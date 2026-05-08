# SpaceBook

> Predictive alignment of reservation systems and actual utilization in public spaces.
> Submission for **Problem Statement 7**.

SpaceBook is an AI-powered booking platform for Bengaluru's shared public infrastructure
— parking, coworking, study zones, sports venues and community halls.
It pairs an Express REST API and an in-browser ML pipeline (no-show prediction,
demand forecasting, allocation optimization) with a clean reservation UI.

---

## Features

- **Browse & Reserve** — search/filter spaces, see live occupancy, book in seconds.
- **My Bookings** — view, cancel, and release slots for walk-in users.
- **No-Show Predictor** — logistic regression over 7 booking features, trained on a
  500-sample synthetic dataset at boot.
- **Demand Forecaster** — hourly per-space demand curves with seasonal weighting.
- **Space Allocator** — converts predicted no-shows into walk-in capacity, lifting
  average utilization.
- **Analytics Dashboard** — utilization charts, no-show breakdown, demand forecast,
  and automated, evidence-based insights.

---

## Project Structure

```
spacebook/
├── backend/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── server.js              # entry point
│       ├── app.js                 # express app config
│       ├── config/                # env-driven config
│       ├── data/                  # in-memory store, seed data, constants
│       ├── ml/                    # predictor, forecaster, allocator
│       ├── routes/                # /api route definitions
│       ├── controllers/           # request → response handlers
│       ├── services/              # business logic (availability, etc.)
│       └── middleware/            # error handler, 404
└── frontend/
    ├── index.html                 # app shell
    ├── css/style.css              # design system + components
    └── js/
        ├── app.js                 # entry, page routing
        ├── api.js                 # HTTP client
        ├── state.js               # client state + session
        ├── auth.js                # login/signup/logout
        ├── utils.js               # date/format helpers
        ├── components/            # modal, toast
        └── views/                 # browse, bookings, analytics
```

---

## Prerequisites

You need exactly two things on the target machine:

| Tool      | Version | Check                |
|-----------|---------|----------------------|
| Node.js   | ≥ 18    | `node --version`     |
| npm       | ≥ 9     | `npm --version`      |
| Git       | any     | `git --version`      |

That's it — no database, no Docker, no Python, no Redis. The backend uses
an in-memory store seeded at boot.

### Installing Node.js

- **macOS** (Homebrew): `brew install node`
- **macOS / Linux** (nvm, recommended for version isolation):
  ```bash
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
  nvm install 20
  nvm use 20
  ```
- **Windows**: download installer from [nodejs.org](https://nodejs.org/)
- **Ubuntu/Debian**: `sudo apt install nodejs npm`

---

## Run on Another Machine

```bash
# 1. Clone
git clone https://github.com/<your-username>/spacebook.git
cd spacebook

# 2. Install backend deps
cd backend
npm install

# 3. (Optional) Override defaults
cp .env.example .env        # edit PORT / CORS_ORIGIN if needed

# 4. Start
npm start
```

You should see:
```
[ml] models trained in 35ms (no-show acc=0.820)
SpaceBook API → http://localhost:3000/api
Frontend     → http://localhost:3000
```

Open **http://localhost:3000** in any modern browser.

The backend serves the frontend statically, so a single command runs the
whole app.

### Demo credentials

Any email + any password works — the API auto-creates a user on first sign-in.
Or use the pre-filled defaults: `arjun@spacebook.in` / `password123`.

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| `command not found: node` | Install Node.js (see prerequisites above) |
| `EADDRINUSE: port 3000` | Another process is on 3000. Run `PORT=4000 npm start` |
| `npm ERR! ENOENT package.json` | Make sure you're in `spacebook/backend`, not the repo root |
| Charts don't render | Allow third-party CDNs (Chart.js, Tabler Icons load from jsdelivr/cloudflare) |
| Browser can't reach API | Check the server log printed `http://localhost:3000` and you opened the same URL |

---

## API Reference

Base URL: `http://localhost:3000/api`

| Method | Path                          | Description |
|--------|-------------------------------|-------------|
| GET    | `/health`                     | Liveness probe |
| GET    | `/spaces`                     | List spaces with today's availability |
| GET    | `/spaces/:id`                 | Single space |
| GET    | `/availability?spaceId=&date=`| Slot availability |
| POST   | `/auth/login`                 | Sign in / auto-register |
| POST   | `/auth/signup`                | Create account |
| GET    | `/bookings?userId=`           | List bookings |
| POST   | `/bookings`                   | Create booking |
| PATCH  | `/bookings/:id/cancel`        | Cancel booking |
| GET    | `/analytics`                  | Aggregate ML analytics |
| GET    | `/analytics/forecast?horizon=`| N-hour demand forecast |
| GET    | `/analytics/allocations`      | Optimized allocations |

---

## ML Pipeline

On boot the server:

1. Generates a deterministic 500-sample dataset (seeded XorShift32 RNG).
2. Trains a logistic regression no-show classifier (200 epochs, lr=0.05).
3. Fits a per-space hourly demand forecaster.
4. Runs the allocator over peak hours to compute walk-in capacity.

All models live in `backend/src/ml/` and are independently swappable.

---

## Tech Stack

- **Backend**: Node.js 18+, Express 4, in-memory store (DB-ready interface).
- **Frontend**: Vanilla ES modules, Chart.js 4, Tabler Icons, Space Grotesk.
- **Architecture**: Routes → Controllers → Services → Data; ML modules isolated.

---

## Roadmap

- Persist sessions/bookings to PostgreSQL.
- WebSocket push for live occupancy updates.
- Real sensor / access-log ingestion.
- Per-user no-show probability (currently aggregate).
