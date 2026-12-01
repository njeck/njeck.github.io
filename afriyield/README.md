# AfriYield — African Investment Learning Lab

**Status:** functional, static web MVP · **Not a live brokerage or market-data product**

AfriYield is a mobile-friendly tool to help people learn about share investing, explore investment scenarios, and keep a simple personal portfolio in their browser. The prototype is inspired by the experience of buying 440 Dangote Refinery IPO shares, but is useful for other companies and markets too.

## What works in this version

- **Overview dashboard:** cost basis, estimated market value, unrealized gain/loss, USD equivalent.
- **Portfolio:** add, edit, remove, and export up to 100 holdings as CSV.
- **Multiple currencies:** NGN, XAF, USD, GHS, and KES; editable, explicitly **manual** FX assumptions.
- **Equity & dividend calculator:** hypothetical stock prices, dividend amount, withholding tax and scenarios.
- **Compound-growth explorer:** lump sum, monthly contributions, years and hypothetical annual return.
- **Learning center:** six introductory lessons and a short interactive quiz.
- **Local-only storage:** no registration, no broker integration, no server-side storage; holdings stay in the current browser unless exported.

The initial Dangote holding of 440 shares at ₦525 is an **editable learning sample**, not a verified brokerage balance. The default reference price and calculator figures are **hypothetical**, not live NGX quotes, and default FX rates are **illustrative inputs** rather than verified current rates.

## Open the app

Open [index.html](./index.html) in your browser, or serve the folder with any static HTTP server:

\`\`\`bash
cd afriyield
python3 -m http.server 8000
# Open http://localhost:8000
\`\`\`

The web app is a **single standalone HTML file** with no package installation or API keys required.

### GitHub Pages

This prototype is in the \`afriyield/\` folder of the existing \`njeck/njeck.github.io\` repository, without changing its root homepage. **If** GitHub Pages serves \`main\` from the repository root, the public URL will be:

\`https://njeck.github.io/afriyield/\`

If the URL does not work, confirm the Pages source in **Repository Settings → Pages**, set branch to \`main\` and folder to \`/(root)\`, then allow the site to publish. The repository has not independently verified Pages availability.

## How calculations work

- **Cost basis:** shares × purchase price.
- **Reference portfolio value:** shares × user-entered reference price.
- **Unrealized P/L:** reference value − cost basis, excluding fees and taxes.
- **Illustrative net dividend:** shares × assumed dividend/share × (1 − entered withholding rate).
- **Currency conversion:** amount / manually entered currency-per-USD rate × target currency-per-USD rate.
- **Compounding:** monthly growth inferred from a hypothetical annual rate and monthly end-of-period contributions.

The app deliberately does not make automatic claims about whether an IPO application was allocated, shares were credited, or dividends are approved or payable.

## Privacy, security & limitations

- No passwords, bank details, CSCS information or broker login should be entered.
- Data is stored in your browser's \`localStorage\`; it does not synchronize across devices.
- CSV is your export/backup mechanism. Clearing site storage will remove holdings.
- Values depend on **user inputs**, which may be incorrect or stale.
- No real-time prices, data provider, paid subscriptions, accounts, notifications, broker trading, dividend-credit confirmation, tax residency determination, or production monitoring are included.
- This platform is for general education. It does not offer personalized investment recommendations or financial services.

## From prototype to sellable product

1. **Market validation:** test calculators and lessons with Cameroon/Nigeria users; confirm demand and language requirements (English/French).
2. **Licensed data:** select an authorized NGX/other-market data provider, record timestamps, explain delayed vs real-time quotes, and handle outages.
3. **User service:** secure authentication, per-user portfolio storage, encrypted transport, backups, privacy policy and retention settings.
4. **Monetization:** introduce free educational features and paid plans only after reliable data, payments and user support exist.
5. **Compliance review:** evaluate applicable financial promotion, data protection, consumer rights, AML/KYC (if handling funds), tax, and market-data licensing requirements before charging customers.
6. **Quality:** add automated tests, accessibility checks, vulnerability scanning, release process and analytics with consent.

## Intellectual property

No open-source license has been granted in this folder. All rights reserved by the repository owner unless a license is explicitly added. Note that the code lives in a **public** GitHub repository and can be viewed publicly; for proprietary features, use a dedicated **private** repository and properly separate frontend code from server-side secrets or licensed-data access.

---

**Project name:** AfriYield (working name; not a verified trademark).  
**Maintainer:** GitHub [@njeck](https://github.com/njeck)
