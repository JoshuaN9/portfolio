"""Flask entry point for Joshua Nweke's portfolio.

The existing HTML pages and assets are served as-is while Flask provides
a production WSGI server and a small health endpoint for Render.
"""
from pathlib import Path

from flask import Flask, abort, jsonify, send_from_directory

BASE_DIR = Path(__file__).resolve().parent
app = Flask(__name__)

ALLOWED_SUFFIXES = {
    ".html", ".css", ".js", ".svg", ".jpg", ".jpeg", ".png",
    ".webp", ".gif", ".ico", ".pdf", ".json", ".woff", ".woff2",
    ".ttf", ".map",
}


@app.after_request
def add_security_headers(response):
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
    return response


@app.get("/healthz")
def health():
    return jsonify(status="ok"), 200


@app.get("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")


@app.get("/<path:filename>")
def public_files(filename):
    requested = Path(filename)

    # Keep repository metadata, dotfiles, and application source private.
    if any(part.startswith(".") for part in requested.parts):
        abort(404)
    if requested.suffix.lower() not in ALLOWED_SUFFIXES:
        abort(404)

    return send_from_directory(BASE_DIR, filename)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
