# Secure backend integration — milestone 4

Powered by Kallen Meridian Labs. The Cloud Research page is a disabled-by-default integration preview; the independent private backend package is delivered separately. Do not put backend code or keys into the public Pages repo.

- The existing local assistant remains usable without credentials.
- Cloud Research has an authenticated API client for an isolated staging origin. The existing public GitHub Pages origin is deliberately blocked from activation. Public config contains no endpoint or credentials. Do not enable with the public demo's authentication or shared browser origin.
- The private backend combines billing sandbox, server-side research, versioned licensed-data registry, provider permission checks, exact financial calculations, evidence-ID model adapter and account/global AI quota logic. No unlicensed data, model keys or merchant credentials in this repository.
- Expected API: GET /health, GET /api/research/catalog, POST /api/research/ask. Authentication is an email-verified Supabase test user. Browser sends selected instrument ID/topic/language/optional consented question/request UUID, never entitlement or fabricated price cards. Server selects authorized evidence. Model only chooses allowed IDs.
- Activation requires private repo, isolated Supabase migrations and privilege/concurrency tests, Render service, approved source registry, actual AI test, auth review and restricted CSP on the staging origin. Existing client uses the prior pinned Auth SDK solely for staging compatibility; review/update dependencies and pin network allowlists before any customer release.
- Backend local test suite: 55 passing automated tests with mocked dependencies/HTTP. Database SQL, live provider calls, real browser integration and deployment not yet verified. No live payments, licensed automatic feed or background alerts enabled. Do not treat this as production-ready.
