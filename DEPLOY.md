# Deploying Naseej on Render

One web service serves both the API and the built frontend. SQLite and uploaded
photos live on a persistent disk. Everything Render needs is in `render.yaml`.

## Before you start

- Deploy from `main`. Make sure the latest work is merged and CI is green.
- The blueprint uses the **Starter** plan because persistent disks are not
  available on the free plan. Confirm the cost with the team first.
- You need a GitHub account with access to the repository.

## 1. Create the service

1. In Render, choose **New > Blueprint** and select this repository.
2. Render reads `render.yaml` and asks for one value, `BASE_URL`. Enter
   `https://placeholder.invalid` for now. The real address does not exist yet.
3. Create the blueprint. The first build runs
   `pip install` and then `npm ci && npm run build` in `frontend/`, which
   writes the site into `backend/app/static/`.

Render sets these for you from the blueprint:

| Variable | Value | Why |
|---|---|---|
| `ENVIRONMENT` | `production` | Secure cookies; required values must be present |
| `SECRET_KEY` | generated | Signs sessions. Never change it, or everyone is signed out |
| `DATABASE_URL` | `sqlite:////var/data/naseej.db` | On the persistent disk |
| `UPLOAD_DIR` | `/var/data/uploads` | On the persistent disk |
| `AI_PROVIDER` | `standin` | Built-in assistant until a model is connected |
| `PYTHON_VERSION` / `NODE_VERSION` | `3.14.7` / `22` | Match CI |

## 2. Set the real address

1. When the first deploy finishes, copy the service URL, for example
   `https://naseej-abcd.onrender.com`.
2. In **Environment**, set `BASE_URL` to that URL with **no trailing slash**.
3. Save and redeploy.

QR codes point to `BASE_URL/p/<slug>`. A QR code printed before this step
points at the wrong place forever, so **do not reserve or print any QR labels
until `BASE_URL` is final**. If you later add a custom domain, change
`BASE_URL` before anyone prints labels.

## 3. Check it works

- [ ] `https://<your-url>/api/health` returns `{"ok":true}`.
- [ ] Register a Business account on a phone and complete onboarding.
- [ ] Start a pattern, edit it, refresh: the change is still there.
- [ ] **Manual deploy** again, sign in, and the project is still there
      (proves the disk works).
- [ ] Publish tab: reserve a QR code, print it, scan it with a second phone's
      normal camera. It opens the public product page.

## 4. Connecting a real AI model

The studio talks to the assistant only through
`backend/app/features/ai/provider.py`. The contract is written at the top of
that file:

```python
def respond(self, message: str, params: DesignParams, step: int)
    -> tuple[str, dict | None]
```

- Return the reply text and, when the user asked for a change, a proposal
  `{"summary", "tool_calls", "new_params", "name"}`.
- Build proposals with `tools.plan(params, edits)` so `new_params` is always
  a valid design. The studio's preview, apply and undo then work unchanged.
- Fill in `providers/dgx.py` or `providers/gemini.py`, add any keys as new
  environment variables in Render (never in Git), then set
  `AI_PROVIDER=dgx` or `AI_PROVIDER=gemini`.
- The app refuses to start if `AI_PROVIDER` is misspelled, so a typo shows up
  in the deploy log, not in front of a tester.
- Settings shows the active engine's `name`. Keep it accurate: testers must
  never be told a model answered when the built-in assistant did.
- The built-in assistant is in `providers/standin/` and is a good reference.
  Its tests are in `backend/tests/features/test_ai.py`.

## Optional: error tracking

Set `SENTRY_DSN` in Render's environment for server errors. For browser
errors, set `VITE_SENTRY_DSN` too; it is read at build time, so redeploy
after setting it. Personal data is not sent.

## Good to know

- Run a single instance. The login rate limit is kept in memory.
- Back up `/var/data` (database and uploads together) before any schema
  change. Tables are created on start-up; there are no migrations yet.
- `autoDeploy` is off. Deploy manually after CI passes.
- If the build fails with `npm: command not found`, the Python environment
  has no Node. Switch the service to a Docker or Node build, or ask in the
  team chat before changing the blueprint.
