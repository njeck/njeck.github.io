# AfriYield — African Investment Learning Lab

**Powered by Kallen Meridian Labs** — working publisher brand for this independent project. Kallen Meridian Labs is a provisional brand, not a claim of incorporation or registered trademark. MC Security SARL is not identified as the owner; any sponsorship attribution requires a documented agreement.

**Project status:** Phase 2 frontend committed. This is an **educational prototype**, not a licensed broker, real-time market-data feed or paid production service.

## Public application

**Website:** https://njeck.github.io/afriyield/

**Source:** https://github.com/njeck/njeck.github.io/tree/main/afriyield

AfriYield helps African investors practice share valuation, dividend estimations, exchange-rate conversions and longer-term planning without providing investment recommendations.

## Working features

- Bilingual English/French interface, with a language switcher on the main toolbar.
- Responsive dashboard with manually calculated holdings summaries.
- Portfolio management: add/edit/remove up to 100 positions and export CSV.
- Share-value, profit/loss, hypothetical dividend and withholding-tax calculators.
- Editable, **manual** FX assumptions for NGN, XAF, USD, GHS and KES.
- Long-term savings growth scenario calculator.
- Six short lessons, an investment risk explanation and a quiz.
- Sample Dangote 440-share holding: **illustrative only, not confirmed brokerage holdings**.

## Account registration — implementation complete, activation pending

Registration, email/password sign-in, email verification, sign-out and opt-in per-account portfolio backup/restore are implemented with Supabase Auth and PostgreSQL Row-Level Security design.

**However registration is disabled until the owner configures the Supabase project.** The public site will not accept a password until the provider is connected. See [PHASE2_SETUP.md](PHASE2_SETUP.md) for exact activation instructions and [supabase-schema.sql](supabase-schema.sql) for the required security policies.

Accounts are optional for the free calculators. Guest holdings are stored on the user's browser only. After the backend is configured, authenticated users can explicitly save their portfolio to their account and load it back with confirmation. This is not automatic two-way synchronization.

### Architecture

- `index.html`: dashboard and calculator code.
- `phase2.css`: mobile-friendly presentation.
- `i18n.js`: local English/French text translations.
- `auth.js`: optional Supabase JS SDK auth integration and opt-in cloud backup.
- `config.js`: safe **public-only** endpoint/key configuration. No secrets are committed.
- `supabase-schema.sql`: per-user RLS policies and an atomic portfolio save function.
- `PHASE2_SETUP.md`: activation, privacy and security checks.

## Local preview

Download the folder or clone the repository, then run a static server from the repository root:

    python3 -m http.server 8000

Open http://localhost:8000/afriyield/ . No package installation or API keys are required for guest calculators.

## Formula notes

- Cost basis: units × buy price.
- Reference portfolio value: units × user-entered reference price.
- Unrealized gain/loss: portfolio value − cost basis, excluding fees and tax.
- Illustrative net dividend: units × assumed dividend per unit × (1 − assumed tax rate).
- Currency conversion: local currency amount divided by manually entered units-per-USD rate, then multiplied by target units-per-USD rate.
- Savings growth: monthly compounding of an assumed annual return plus end-of-month contributions.

Prices, dividends, taxes and FX rates are **user assumptions**, not live market feeds or guaranteed results.

## Before selling subscriptions

1. Activate email-verified accounts and complete cross-user isolation testing.
2. Implement user privacy controls, account deletion, password recovery and support.
3. Arrange correctly licensed stock and FX price data, with timestamps and outage handling.
4. Perform security review, accessibility testing and regulatory/legal evaluation in each target country.
5. Integrate a lawful payment provider, billing, refund and tax handling.

**Security:** Never commit a database password, Supabase service role/secret key, SMTP secret, provider API key or payment secret to this public repository. Public publishable/anon keys are intended for browser clients; all privileged actions must be enforced by the backend.

## IP and branding

No open-source license is granted. All rights reserved by the repository owner. Code in this public repository is visible to everyone; proprietary backend work should be maintained privately. **AfriYield is a provisional product name** and requires trademark/brand clearance before commercial launch.

Publisher branding: **Kallen Meridian Labs**. Repository ownership and existing intellectual property rights are unchanged.

## Commercial preview

[Plans and pricing](https://njeck.github.io/afriyield/pricing.html) presents the proposed prepaid access model. No live checkout or paid access is activated. See [COMMERCIAL_PREVIEW.md](COMMERCIAL_PREVIEW.md).

## Portfolio intelligence preview

[Portfolio intelligence](https://njeck.github.io/afriyield/ledger.html) adds a session-only, manually recorded transaction ledger and source-aware valuation. See [FINANCIAL_ENGINE.md](FINANCIAL_ENGINE.md) for scope, assumptions and the next data-model milestone.

## Market intelligence preview

[Market intelligence](https://njeck.github.io/afriyield/research.html) adds a session-only multi-exchange directory, source-linked price history, FX conversion, corporate notice revisions and threshold previews. See [MARKET_INTELLIGENCE.md](MARKET_INTELLIGENCE.md). No live feeds or automatic notifications.

## Research assistant preview

[Research assistant](https://njeck.github.io/afriyield/assistant.html) provides bilingual evidence cards, financial statement margin calculations and a controlled import/export contract for optional AI selections. See [AI_RESEARCH_WORKFLOW.md](AI_RESEARCH_WORKFLOW.md). No live model is connected.

## Secure backend integration preview

[Cloud Research](https://njeck.github.io/afriyield/cloud-research.html) contains the disabled-by-default staging client. The separate private backend package must be deployed and verified before it is activated. See [SECURE_PLATFORM_INTEGRATION.md](SECURE_PLATFORM_INTEGRATION.md).