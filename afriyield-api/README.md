# AfriYield API — Render Deployment

Node.js 22+ server using only built-in Node modules.

**Important:** The current API is an operational scaffold, not a market-data product. `/v1/quotes/DANGREF` returns **503**, not a fabricated share price. A licensed and permissioned data source is required before exposing any quote service.

## Endpoints

- `GET /healthz` — health check
- `GET /v1/status` — truthful feature readiness
- `GET /v1/quotes/<SYMBOL>` — 503 with `market_data_not_configured` until a licensed provider is integrated
- `OPTIONS` — restricted to the allowed frontend origin, no wildcard CORS
- All responses are JSON; no authentication, customer portfolios or secrets are handled by the API scaffold.

## Local tests

```bash
node --test afriyield-api/tests/api.test.mjs afriyield/tests/finance.test.cjs
PORT=10000 node afriyield-api/server.mjs
curl -i http://localhost:10000/healthz
curl -i http://localhost:10000/v1/quotes/DANGREF
```

## Render deployment

`render.yaml` in the repository root defines a **separate free-plan web service** for the API (distinct from GitHub Pages). Use the Render Blueprint Dashboard with the repository after selecting the intended workspace:

https://dashboard.render.com/blueprint/new?repo=https://github.com/njeck/njeck.github.io

The Blueprint does not create a Render PostgreSQL database: Supabase PostgreSQL and Auth are used for user accounts, avoiding duplicate customer databases. The service is only created when you review and apply the Blueprint in Render; committing the YAML file alone does **not** deploy it.

Security: Set market-provider API keys only as Render encrypted environment variables, never in public GitHub code. Do not enable market quotes or scheduled collection before licensing, attribution and redistribution permissions are confirmed. Add API authentication, rate limiting and abuse protection before enabling premium API operations.

## Architecture

`GitHub Pages frontend → Supabase Auth + RLS portfolio storage` for customer data.

`GitHub Pages frontend → Render API → licensed market-data provider` for verified prices, only after provider onboarding. No customer secrets are needed in the public web app.
