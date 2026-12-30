# Flask + Render deployment

This branch adds a lightweight Flask/Gunicorn serving layer around the existing portfolio.
The original HTML pages, CSS, JavaScript, project data, résumé pages, and assets remain in place.

## Run locally

```bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

Open http://127.0.0.1:5000 and check http://127.0.0.1:5000/healthz.

## Deploy to Render

The included `render.yaml` defines a free Python web service on the `flask-render-upgrade` branch.
Connect the repository to Render and create the service from this Blueprint, or create a Web Service
manually using:

- Branch: `flask-render-upgrade`
- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn app:app --bind 0.0.0.0:$PORT`
- Health check path: `/healthz`

Free Render web services sleep after 15 minutes without inbound traffic and may take about a minute
to wake up. The free filesystem is ephemeral, so don't store uploaded files or persistent data there.

## Safe rollout

This is a staging branch. The existing `main` branch and GitHub Pages deployment are unchanged.
Keep the current custom-domain DNS and GitHub Pages configuration until the Render deployment is
verified. Only then plan a controlled domain cutover.
