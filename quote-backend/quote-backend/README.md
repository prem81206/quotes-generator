# Quantum Quotes — Full-Stack App

A futuristic quote generator with persistent history.

- **Frontend**: React + Vite (TanStack Start) + Tailwind
- **Backend**: Python Flask + SQLite
- **External API**: https://api.quotable.io/random (with ZenQuotes + DummyJSON fallbacks)

## 1. Backend (Flask + SQLite)

```bash
cd quote-backend
python -m venv .venv
source .venv/bin/activate         # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py                     # http://localhost:5000
```

Endpoints:
- `GET /quote`   — fetch a new random quote, save to DB, return it
- `GET /history` — return all saved quotes (latest first, max 200)

`quotes.db` (SQLite) is created automatically on first run.

Optional `.env` (see `.env.example`) — none required by default.

## 2. Frontend (React + Vite)

```bash
cd quote-app-full
npm install
npm run dev                       # http://localhost:3000
```

Optional: point at a non-default backend by creating `.env`:
```
VITE_API_URL=http://localhost:5000
```

## Database schema

```
quotes(
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  quote      TEXT NOT NULL,
  author     TEXT NOT NULL,
  created_at TEXT NOT NULL   -- ISO timestamp (UTC)
)
```

## How it connects

`Frontend` → `fetch(VITE_API_URL + '/quote')` → `Flask` → external API → `SQLite` → JSON back to UI → history list refreshes.

If the Flask server is not running, the frontend transparently falls back to a small in-memory demo pool so the UI keeps working.
