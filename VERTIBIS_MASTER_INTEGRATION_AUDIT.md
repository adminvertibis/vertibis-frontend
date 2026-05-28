# Vertibis Master Integration Audit

Date: 2026-05-24

## Core Platform Positioning

Vertibis is not only a report generator, GST analytics dashboard, or reconciliation tool.

The aligned platform positioning is:

- MSME Business Health Scoring infrastructure.
- Revenue and Intelligence Operating System for CA, CS, CWA, advocate, and tax consultant partners.
- Future API scoring layer for NBFC lending verification and enterprise vendor onboarding or credit-term workflows.

## Current End-to-End Flow

1. Partner registers from the partner dashboard.
2. Backend stores partner as `pending`, sends registration email to partner, and sends approval alert to admin.
3. Admin approves partner by updating status to `active`.
4. Backend sends approval email.
5. Partner logs in only after active approval.
6. Partner creates MSME client.
7. Partner sends client consent email.
8. Client accepts consent from `/consent/{token}`.
9. Partner uploads/connects GST, ITR, and optional banking data.
10. Backend blocks processing if consent is missing/expired or the partner is over the dashboard client limit.
11. Backend processes report preview without consuming credits.
12. Final PDF/download/share/export stays locked.
13. Unlock endpoint calculates required credits from report type plus client size, deducts credits, writes credit ledger, and enables download.

## Pricing Source of Truth

Dashboard subscription is based on monitored/uploaded clients:

- Starter: Rs 999/month, Rs 9,999/year, 25 clients.
- Growth: Rs 2,999/month, Rs 29,999/year, 100 clients.
- Scale: Rs 6,999/month, Rs 69,999/year, 250 clients.
- Firm: Rs 11,999/month, Rs 1,19,999/year, 500 clients.
- Network: custom.

Founder plans:

- Founding Partner Lite: Rs 5,999/year, 25 clients, 20 credits.
- Founding Partner Pro: Rs 11,999/year, 100 clients, 60 credits.
- Founding Partner Elite: Rs 24,999/year, 250 clients, 150 credits.

Report credits are based on report type and client size:

- Quick Business Health Snapshot: default 0 credits.
- Annual Business Health Report: Small 1, Medium 2, Large 4, Enterprise custom.
- Detailed 2-Year Trend Report: Small 3, Medium 5, Large 10, Enterprise custom.
- Premium Advisory Report: Small 6, Medium 10, Large 25, Enterprise custom.
- Loan Readiness Report: Small 6, Medium 12, Large 25, Enterprise custom.

Credit packs:

- 25 credits Rs 4,999.
- 60 credits Rs 9,999.
- 150 credits Rs 19,999.
- 400 credits Rs 49,999.

## Scoring Model Source of Truth

Backend scoring now follows V2 component shape:

- GST Integrity: 25%.
- ITR Consistency: 20%.
- Cashflow Health: 20%.
- Compliance Behaviour: 20%.
- Data Credibility: 15%.

Future derived indices:

- Lending index for NBFCs and banks.
- Vendor reliability index for enterprises.
- Compliance risk index for CA review.

## Sync Completed In This Pass

- Backend added admin login endpoint for admin panel.
- Backend admin APIs now expose users, payments, website leads placeholder, normalized stats, and richer report metadata.
- Backend partner registration/approval flow retained and aligned with pending-to-active approval.
- Backend client model now stores email/phone and consent-request metadata.
- Backend added email consent request and public consent acceptance endpoint.
- Partner frontend added `/consent/[token]` acceptance page.
- Partner dashboard now requests consent by email instead of treating manual consent as the primary action.
- Backend report generation now stores report number, report type, turnover band, report price, credit usage, scoring version, profile, and branding mode.
- Partner report generator now exposes Quick, FY, and Detailed report products.
- Partner credits page now shows partner subscriptions and report product pricing.
- Admin panel now calls backend for partner approval/status changes.
- Website pricing and FAQ now align to the current subscription/report pricing model.

## Commercial Product Sync Completed On 2026-05-24

- Partner pricing and entitlement config is isolated in `lib/pricing.ts`.
- Backend default pricing and unlock economics are isolated in `app/pricing_config.py`.
- Live Action Center now uses action cards, action queue tabs, CA Money Radar, Report Ready Queue, Follow-up Pipeline, score movement, and copy/download weekly summary.
- Partner Credits page now shows dashboard plans, founder plans, credit packs, report credit matrix, ROI example, and locked-report explanation.
- Partner Reports page now creates report previews without consuming credits and opens an unlock modal before final download.
- Backend report unlock now calculates credits dynamically from report type and client size, blocks insufficient credits, deducts credits, and writes `CreditTransaction`.
- Legacy upload wizard no longer consumes credits during processing.
- Admin Settings now contains package, client size band, report type, credit matrix, credit pack, entitlement, ledger, unlock-history, and pricing-preview controls using an isolated config adapter.
- Admin CA Management plan choices now include Starter, Growth, Scale, Firm, Network, and Founder plans.

## Remaining Product Gaps

- Payment gateway and invoice generation for credit purchase.
- Persist pricing/package/credit matrix changes to real database tables instead of the current frontend-safe config adapter.
- Client-facing consent page should show full consent terms before acceptance, not only a success state.
- Report builder still produces a basic PDF; it should converge toward the supplied Detailed Business Health Report HTML structure.
- Partner Practice Intelligence Report is still a report reference, not a live dashboard/report generator.
- Opportunity engine is still rule-light; it needs dynamic events, lifecycle stages, fee estimation, reminders, won/lost tracking, and monthly change detection.
- Dynamic monitoring, predictive alerts, sector-specific KPIs, client collaboration, and CA revenue memory are not fully implemented.
- NBFC/enterprise API product layer needs authentication, versioned score APIs, webhook/audit model, SLAs, and tenant-level data contracts.
- GST GSP/API ingestion is represented as future-ready schema fields but not live integration.
- LLM advisory is currently deterministic fallback text; production LLM integration, guardrails, and prompt/version tracking remain pending.

## Integration Rule

Any future chat should treat this file plus the backend schemas as the source of truth before changing pricing, report products, scoring labels, consent, approval, or credit behavior.
