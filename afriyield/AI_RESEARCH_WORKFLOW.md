# AfriYield research assistant — Kallen Meridian Labs

## Implemented now
Public local preview at /afriyield/assistant.html. English/French answer cards, imported market research backups and saved DANGREF close/FX records, company overview, previous-session movement (only when calendar evidence supports it), dated FX, corporate notices and dividend status, optional user-entered revenue/net profit and deterministic net margin with explicit reporting scale, financial education and fraud-awareness lessons. Cards retain original HTTPS source links and evidence limitations. No live model call, browser data transmission, advice, brokerage or verified account claims.

## Complete target workflow
1. Acquire licensed exchange prices, calendars, FX and issuer disclosures. Maintain provider permissions and evidence IDs.
2. Ingest immutable, dated observations and document revisions; quarantine conflicting, future, stale or incomplete inputs. Do not infer missing sessions or dividend dates.
3. Parse permitted documents into reviewed structured facts; keep publication date, period, accounting scale, currency and page/section citation. Actual PDF extraction is not implemented.
4. Compute valuations and returns in the existing finance engine, not in an LLM. Distinguish pending IPO, allotted shares, realized P/L and recorded cash.
5. Authenticate customer, check subscription, consent and usage limits; retrieve only the customer's authorized facts and licensed public content.
6. Build a minimal research packet. The model selects only existing evidence IDs and educational explanation cards using structured output. No browser, arbitrary tools, trading or access to customer accounts. Treat user questions and excerpts as untrusted data.
7. Validate response schema, packet ID, allowed IDs and duplicates; render original deterministic calculations and source links; always show relevant evidence gaps. No free-form model claims are published. Refusal, invalid response, timeout or no reliable evidence falls back to local research.
8. Customer reads, follows citations, and saves a research report. Opt-in price/dividend alerts run independently from AI after licensed closing data is validated; notification delivery is not implemented.
9. Log service metadata without raw personal questions, enforce quotas, monitor accuracy and costs, test cross-user isolation and document rollback.
10. Billing remains disabled until legal, merchant, data rights, security and integration gates pass.

## Developer model interface (not deployed)
Export a research packet, review it for personal or restricted data, then use the separate private developer adapter to request an evidence selection. The returned selection must contain version:1, packetId matching the exported packet, selectedIds array of 1–10 distinct existing card IDs. The public page cannot authenticate the selection origin. The imported file cannot replace facts or add claims. Fictional examples cannot be sent. Use permitted source data only; no secrets in the repository.

## Tests
24 assistant evidence assertions passed in direct pure JS tests. Run node afriyield/assistant-core.test.cjs. Browser integration, API integration, licensed feed and production controls are pending. Model output schema validation does not certify factual accuracy or relevance. No fully autonomous live assistant is enabled.

## Commercial design
Free: local research and academy. Premium: proposed limited authenticated AI research and reports. Professional: proposed advanced company comparisons and expanded quotas. Enterprise: contracted licensed research and governance. Validate willingness to pay, data rights and unit economics before accepting payments. Kallen Meridian Labs is independent; no MC Security sponsorship or ownership inferred.
