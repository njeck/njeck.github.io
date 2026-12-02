# AfriYield architecture and security review

**Review date:** 2 December 2026  
**Review target:** GitHub `njeck/njeck.github.io`, `afriyield/` and the new `afriyield-api/` service  
**Status:** Proposed changes in PR #3; **not** production-certified or merged.

## System architecture

```text
User browser (English / Français)
        |
        +--> GitHub Pages (afriyield/index.html, app.js, financial.js, i18n.js)
        |         |- local guest portfolio
        |         |- account-scoped browser cache
        |         '- no live stock quotes or money transfers
        |
        +--> Supabase Auth (HTTPS, password reset, confirmation, session)
        |         '- Supabase PostgreSQL (portfolio_holdings, RLS)
        |                    |- authenticated per-user access
        |                    '- save_my_portfolio() transactional replacement
        |
        '-(future)--> Render API (/healthz, /v1/status)
                      '- licensed NGX/FX data provider (NOT configured)
```

**No Render PostgreSQL instance is created**: we use Supabase PostgreSQL for customer portfolios. Render is reserved for an independently deployable API that can proxy licensed market data later. No broker credentials, investment execution or paid billing is implemented.

## Review findings

| Priority | Finding | Status | Notes |
|---|---|---|---|
| High | Browser holdings were in a single `localStorage` key even when users changed accounts | **Fix proposed** | Separate guest and per-UUID keys, explicit account switch; never claim browser storage is encrypted |
| High | No live Supabase account backend configured | **Blocked** | Keep signup disabled. Owner must connect Supabase, apply schema and test isolation with two separate users |
| High | No verified market-data license or provider | **Safeguarded** | Render API returns 503 for quotes rather than inventing prices |
| Medium | Inline app JS and no CSP | **Fix proposed** | App moved to same-origin JS; meta CSP restricts scripts and connections; inline styles remain permitted |
| Medium | Calculator business rules coupled to DOM | **Fix proposed** | Shared pure module, validated ranges, unit tests and negative-scenario tests |
| Medium | Formula injection risk in exported CSV | **Fix proposed** | Prefix spreadsheet-formula-looking cells, including leading whitespace/control characters |
| Medium | No password recovery flow | **Fix proposed** | Supabase resetPasswordForEmail + updateUser, pending real provider test |
| High | Third-party Supabase SDK loaded from CDN without SRI | **Open** | Pin and self-host a vetted SDK build or add a verified SRI hash before production |
| High | No tested legal/privacy/account deletion controls | **Open** | Require privacy/terms, delete flow, retention, support and breach response |
| Medium | GitHub Actions runner never started for custom CI | **Blocked** | Workflow exists but its job failed with zero steps. Requires GitHub Actions settings/billing/runner inspection |
| Medium | No end-to-end browser and authenticated multi-user tests | **Open** | Add Playwright and Supabase integration tests after backend provisioned |

## Verification performed

- Read current source from the connected GitHub repository rather than trusting earlier conversation summaries.
- Shared financial module: verified 440 × ₦525 cost = ₦231,000; 440 × ₦629 hypothetical market value = ₦276,760; P/L ₦45,760; ₦16 × 440 × (1 − 10%) = ₦6,336 illustrative net dividend.
- Evaluated 12 direct code-level assertions (financial math, loss, FX, invalid inputs, CSV injection, JS syntax, static CSP and policy presence): **12 passed**.
- Evaluated 6 API route assertions with a simulated HTTP response environment (health, no quote fabrication, status, CORS, method constraints): **6 passed**.
- Parsed Render Blueprint YAML syntax locally and compared selected fields with the current Render Blueprint reference.
- Created GitHub Actions CI for Node syntax, financial math, API tests and static security rules. Its first run failed before any runner steps began; **CI is not green**.
- No Supabase Auth or database integration test was possible without owner project setup.
- Render deployment was **not performed** because the account's intended workspace has not been explicitly confirmed.
- The existing published GitHub Pages site was not replaced by this branch.

## Risk and launch gates

1. **Require green CI** and a production-like browser test before merging PR #3 to `main`.
2. **Activate Supabase in the owner's project**, require verified email, configure redirects and RLS, prove User A cannot read/modify User B's holdings, and add account deletion/recovery tests.
3. **Verify CSP and dependency integrity**: pin/self-host auth SDK, make sensitive operations server-enforced.
4. **Deploy Render API** only to a confirmed workspace and verify `/healthz`; keep live quotes disabled until a lawful market-data agreement exists.
5. **Treat the platform as educational** until financial data licensing, consumer disclosures, privacy requirements and payment obligations are reviewed.

## Operations and reproducibility

- GitHub PR: https://github.com/njeck/njeck.github.io/pull/3
- GitHub Actions: https://github.com/njeck/njeck.github.io/actions
- Existing website: https://njeck.github.io/afriyield/
- Supabase setup guide: [PHASE2_SETUP.md](./PHASE2_SETUP.md)
- Render API documentation: [../afriyield-api/README.md](../afriyield-api/README.md)
- Suggested Render Blueprint URL (after merge): https://dashboard.render.com/blueprint/new?repo=https://github.com/njeck/njeck.github.io

**Important:** Client-side account namespaces reduce accidental shared-browser disclosure but do not encrypt browser storage. Users with access to a device's browser profile may still inspect data; avoid shared devices for sensitive personal portfolios.
