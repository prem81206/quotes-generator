"""
Quantum Quotes — Flask backend
GET  /quote    -> fetch a random quote from an external API, save to SQLite, return it
GET  /history  -> return all saved quotes (latest first)
"""
import os
import sqlite3
from datetime import datetime
from contextlib import closing

import requests
from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # allow the React frontend (any origin) to call us

DB_PATH = os.path.join(os.path.dirname(__file__), "quotes.db")
# Primary external quote API + a couple of fallbacks
QUOTE_SOURCES = [
    ("https://api.quotable.io/random", lambda j: (j["content"], j["author"])),
    ("https://zenquotes.io/api/random", lambda j: (j[0]["q"], j[0]["a"])),
    ("https://dummyjson.com/quotes/random", lambda j: (j["quote"], j["author"])),
]

# ---------- DB helpers ----------
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with closing(get_db()) as db:
        db.execute(
            """
            CREATE TABLE IF NOT EXISTS quotes (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                quote       TEXT    NOT NULL,
                author      TEXT    NOT NULL,
                created_at  TEXT    NOT NULL
            )
            """
        )
        db.commit()

def row_to_dict(r):
    return {"id": r["id"], "quote": r["quote"], "author": r["author"], "created_at": r["created_at"]}

# ---------- External API ----------
def fetch_random_quote():
    """Try each source until one succeeds."""
    last_err = None
    for url, parser in QUOTE_SOURCES:
        try:
            r = requests.get(url, timeout=6, verify=True)
            r.raise_for_status()
            text, author = parser(r.json())
            if text and author:
                return text.strip(), author.strip()
        except Exception as e:
            last_err = e
            continue
    raise RuntimeError(f"All quote sources failed: {last_err}")

# ---------- Routes ----------
@app.get("/")
def root():
    return jsonify({"service": "quantum-quotes", "endpoints": ["/quote", "/history"]})

@app.get("/quote")
def new_quote():
    try:
        text, author = fetch_random_quote()
    except Exception as e:
        return jsonify({"error": str(e)}), 502

    created_at = datetime.utcnow().isoformat() + "Z"
    with closing(get_db()) as db:
        cur = db.execute(
            "INSERT INTO quotes (quote, author, created_at) VALUES (?, ?, ?)",
            (text, author, created_at),
        )
        db.commit()
        new_id = cur.lastrowid
        row = db.execute("SELECT * FROM quotes WHERE id = ?", (new_id,)).fetchone()
    return jsonify(row_to_dict(row))

@app.get("/history")
def history():
    with closing(get_db()) as db:
        rows = db.execute(
            "SELECT * FROM quotes ORDER BY id DESC LIMIT 200"
        ).fetchall()
    return jsonify([row_to_dict(r) for r in rows])

if __name__ == "__main__":
    init_db()
    app.run(host="0.0.0.0", port=5000, debug=True)
