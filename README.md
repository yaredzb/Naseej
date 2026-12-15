# Naseej
Plain weave studio. Create a Python 3.14 virtual environment, install with `pip install -r backend/requirements.txt` and run `pytest backend/tests` from the root.


## Run locally

After installing Python dependencies, use Node 22 and run `cd frontend && npm ci && npm run build`. Return to the repository root and start `uvicorn app.main:app --app-dir backend --no-access-log`. Open http://localhost:8000/register. For hot frontend changes run `npm run dev` from frontend with the API running. Set environment variables in your shell using .env.example as a guide. A random development session key changes on restart unless SECRET_KEY is set.

Check with `ruff check backend` and `pytest backend/tests`. In frontend run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. The fixtures in backend/tests/fixtures/weave are shared between pytest and Vitest.

## Deployment

Follow DEPLOY.md for the Render steps, the post-deploy checks and how to connect a real AI model. Review the paid web service and disk settings in render.yaml and confirm cost with the team before provisioning. Use the GitHub repository as a Render blueprint. Set BASE_URL to the final HTTPS origin without a trailing slash. Verify /api/health, a full sign-in and a saved project across a restart. Deploy manually after green CI. Do not distribute QR codes until the domain is stable. Test prints using a second device. Keep database and uploads on the same persistent disk and back up both before schema changes. Do not run multiple workers with the in-memory login throttle.

Optional Sentry settings use SENTRY_DSN at runtime and VITE_SENTRY_DSN at build time. Keep credentials out of Git. See docs/testing for real device acceptance checks.

For browser tests, activate the virtual environment, install Chrome and run `npx playwright test` from frontend after building. The suite starts a separate local test service with a disposable database under `.qa/`.
