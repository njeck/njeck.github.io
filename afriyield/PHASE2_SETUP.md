# AfriYield Phase 2 — bilingual UI and secure accounts

Updated: 2 December 2026.

## Deployed frontend
- English/French language switcher (i18n.js), language remembered on this device.
- Mobile UI improvements (phase2.css).
- Real Supabase email/password signup, login, email confirmation and logout logic (auth.js).
- Explicit Save/Load account portfolio functions with RLS schema, when configured.
- Guest mode works without sign-in and uses browser-only local storage.

## Critical current status
**Customer registration is not activated yet.** You must connect your own Supabase project. Until then, the UI shows an activation notice instead of accepting passwords. GitHub Pages serves only static code and cannot itself secure customer registration.

## How to activate
1. Open https://supabase.com/ and create your Supabase project. Keep the database password private.
2. Configure Authentication → Providers → Email. Require email confirmation. Configure sending, reset, anti-abuse and rate limits.
3. Under Authentication → URL Configuration, set the application URL and redirect allowlist to https://njeck.github.io/afriyield/ .
4. In the Supabase SQL editor, review then run the contents of supabase-schema.sql. It creates a customer portfolio table, RLS policies and a transactional replace procedure.
5. Copy the **public Project URL** and **publishable / anon key** (never a secret or service_role key).
6. Update the public config.js file in this folder with those two values:

    window.AFRIYIELD_AUTH_CONFIG = { supabaseUrl: 'https://YOUR-PROJECT.supabase.co', supabaseAnonKey: 'YOUR_PUBLIC_ANON_KEY' };

7. After GitHub Pages deploys, test signup, email confirmation, login, logout and explicit Save/Load with two separate user accounts. Verify that one user cannot read or write another user's holdings.
8. Before inviting customers, add and review account deletion, password recovery, privacy policy, legal terms, backups, accessibility, monitoring, consumer support and data retention.

## Important security and product facts
- The official Supabase SDK provides authentication over HTTPS. The website does not store passwords itself.
- Portfolio data stay in localStorage until the signed-in user explicitly chooses Save portfolio to account.
- The **Load saved portfolio** action asks for confirmation before replacing local holdings.
- The database applies per-user Row Level Security, with a transaction for account backups.
- Never put a Supabase secret/service_role key, database password or payment secret in a public GitHub file.
- The frontend and JS are publicly viewable; protect data at the backend rather than relying on hidden code.
- No live share price, brokerage connection, payment system, or approved paid plan is currently included.
- Production deployment requires independent security testing and compliance review for user data and financial promotions.

## Launch checklist
- [x] Bilingual frontend and improved mobile styling
- [x] Auth UI and integration code committed
- [x] SQL schema with row-level security committed
- [ ] Configure Supabase project and email verification
- [ ] Validate access-control security with two actual accounts
- [ ] Verify production account lifecycle and privacy compliance
- [ ] Licensed market-data feed and verified FX data
- [ ] Paid subscriptions and payment processing
