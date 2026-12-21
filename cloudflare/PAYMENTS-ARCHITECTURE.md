# SoloFlow Lab direct USDT checkout design

## Scope

The intended payment methods are exclusively:
- USDT on TRON using TRC20.
- USDT on Ethereum using ERC20.

No fiat checkout, BEP20, other tokens, or other networks are in scope.

This document is an implementation plan, not a live payment service. Checkout and payment acceptance must remain disabled until legal/provider eligibility, pricing, independent chain verification, secure fulfilment, and end-to-end tests are complete.

## Important limitation of the current wallet setup

The current receive page displays one shared address per chain. A shared address is not a safe order identifier. TRON and Ethereum USDT transfers do not provide a general-purpose invoice memo that can reliably identify a customer order. Matching only by amount and timestamp can misattribute concurrent or repeated transfers.

Preferred production design:
1. Create a dedicated receiving-wallet setup with a pool of unique deposit addresses for each supported chain.
2. Derive deposit addresses from an offline-controlled HD wallet. Keep seed phrases and private keys offline; never upload them to GitHub, Cloudflare, or ChatGPT. A read-only derivation configuration may be used by the Worker only if its security and privacy implications are reviewed.
3. Bind one deposit address to one order and one chain. Never reuse an address while an order is pending or unresolved.
4. Verify transfers server-side against the canonical USDT contract for the selected chain, exact destination, exact amount, successful execution, and chain finality/confirmation policy.
5. Enforce unique transaction hashes and idempotent state transitions in D1. Reject wrong-token, wrong-network, underpaid, overpaid, failed, replaced, duplicate, and stale transactions into a review path.
6. Store paid deliverables in private object storage, not public GitHub Pages. Issue short-lived, order-bound download tokens only after payment is verified.
7. Reconcile and sweep funds to the operator's treasury wallet using a separately reviewed operational process.

If unique per-order addresses are not available, a shared-wallet/unique-amount fallback must be treated as higher risk and must not be enabled without explicit design review, concurrency controls, expiry handling, and manual exception handling.

## Chain verification

### TRC20
- Query a trusted TRON data provider from the Worker, not from the customer's browser.
- Filter by the official USDT TRON contract, exact destination, exact integer token amount, and a confirmed transaction.
- Treat provider data as untrusted until transaction and block details are cross-checked.
- Keep provider API credentials in Worker secrets.

### ERC20
- Query a trusted Ethereum data provider from the Worker.
- Filter by the official USDT Ethereum contract, exact destination, exact integer token amount, successful transaction receipt, and a confirmation threshold.
- Check chain ID 1 and reject lookalike token contracts.
- Keep provider API credentials in Worker secrets.

The final contract addresses, API providers, confirmation thresholds, rate limits, and outage/fallback behavior must be pinned and tested before production.

## Order lifecycle

`created -> awaiting_payment -> confirming -> paid -> fulfilled`

Exception states:
- `expired`: invoice window elapsed without a qualifying transfer.
- `review`: underpayment, overpayment, wrong token/network, duplicate, provider disagreement, or other anomaly.
- `cancelled`: cancelled before payment.
- `refunded`: only after an independently verified refund transaction and operator review.

Never mark an order paid based on a screenshot, pasted transaction hash alone, browser callback, or unverified webhook.

## Security controls

- Server-side product IDs and prices only; never trust client-supplied amounts.
- Cryptographically random order IDs and download tokens.
- Database uniqueness for transaction hashes and deposit-address assignments.
- Atomic/idempotent payment transitions.
- Strict request schemas, body-size limits, CORS allowlist, rate limiting, abuse controls, and audit events.
- No public listing of orders or customer information.
- No private keys, seed phrases, or wallet recovery data in application secrets.
- Private file storage and short-lived download URLs.
- Privacy notice, data minimization, retention schedule, refund policy, and incident process.

## Proposed introductory product pricing (draft only)

The operator approved choosing fair introductory prices. The current proposed catalog is stored in `cloudflare/product-pricing.json` and is **not live checkout pricing**:

| SKU | Product | Price |
|---|---|---:|
| `ai-creator-starter-kit` | AI Creator Starter Kit | 3.99 USDT |
| `solo-business-os` | Solo Business OS | 4.99 USDT |
| `ai-tool-decision-matrix` | AI Tool Decision Matrix | 2.99 USDT |
| `all-three-bundle` | All three products | 8.99 USDT |

Prices are one-time, identical on TRC20 and ERC20, and denominated in USDT. The bundle is approximately 25% below the combined individual prices. Amounts in base units are recorded as integer strings (USDT uses 6 decimals on both supported chains). Reassess pricing after the kits gain worked examples, editable assets, and more substantial content.

**Do not display these as purchasable prices or accept funds yet.** The current product files are still marked free beta and are publicly accessible. Before charging, move paid deliverables to private storage, implement secure order-specific deposits and chain verification, complete legal/provider eligibility review, and pass the go-live gates below.

## Paid product fulfilment status

The existing free-beta files and PDFs are publicly reachable from GitHub Pages. They must not be relabelled as paid or used as paid-download targets. Paid editions need materially expanded content, editable worksheets/templates, versioned release files, and private object storage through either a private Cloudflare R2 bucket or the supported private Backblaze B2 S3-compatible path. Neither storage provider may be public. Only the Worker should issue short-lived signed downloads after an order reaches `fulfilled`. No R2 public development URL should be exposed in the browser or product catalogue.

## Go-live gates

Do not set `PAYMENTS_ENABLED=true` until all are true:
1. The operator confirms the business activity and crypto collection are lawful and permitted for the actual operating jurisdiction and customer markets. No geographic or sanctions restrictions may be bypassed.
2. Product prices in USDT and refund/cancellation rules are approved.
3. Unique deposit-address strategy and custody/reconciliation process are approved.
4. Provider access and API secrets are configured securely.
5. D1 migrations, payment verification, private delivery, and audit controls are deployed.
6. Automated tests cover wrong chain/token, failed transactions, confirmations, under/overpayment, duplicate/replay, concurrent orders, provider outage, expired invoices, and download-token abuse.
7. A full test on each chain is completed with small test transfers and no customer funds at risk.
8. The operator explicitly authorizes live activation after reviewing the test evidence.

Until then, the public wallet page is informational only and must clearly say not to send funds.


## Read-only catalogue API

The deployed `GET /api/catalog` endpoint exposes the three individual kits and the all-three bundle, with localized page and PDF URLs for all 12 published languages. The endpoint is informational only: each entry remains `free-beta`, `price: null`, and `saleEnabled: false`. The API does not create orders or accept payment claims. The health endpoint reports checkout unavailable. This catalogue expansion does not change any payment go-live gate.


## Private download endpoint implementation

The Worker now has a guarded `GET /api/download?token=...` route. It accepts only a 64-character hexadecimal bearer token, hashes it with SHA-256, looks up the grant in D1, requires the related order to be `fulfilled`, checks expiry and the maximum download count, fetches the object from the private `PREMIUM_ASSETS` R2 binding or the configured private Backblaze B2 S3-compatible endpoint, and atomically consumes a download slot. The database stores only the token hash, never the bearer token. Responses are marked private/no-store and force attachment download.

The `download_tokens` table is added idempotently to the D1 schema. Tokens are not issued by any public route, and there is still no order-creation or payment-verification route. A future trusted payment-fulfilment service must generate 32 cryptographically random bytes, store only the SHA-256 hash alongside an allowlisted `paid/<language>/<sku>.pdf` object key, expiry, and download limit, and issue the raw token to the customer once. The endpoint must remain unused until real private assets are uploaded and payment verification is complete.

The public GitHub repository is not a suitable source for paid assets. Never commit premium files, token values, wallet secrets, or R2 credentials to it.
