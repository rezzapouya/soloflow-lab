# SoloFlow Lab

A responsive multilingual digital-resource storefront focused on practical AI workflows for creators and small teams.

## Live site
https://rezzapouya.github.io/soloflow-lab/

## Current status
- Public home page, product catalogue, privacy, terms, and refund pages.
- Three digital-resource products published as free beta resources.
- 12 language hubs, 36 localized product pages, and 48 PDFs.
- Cloudflare Worker exposes `GET /api/health` and `GET /api/catalog`.
- D1 database is prepared for future order records.
- Checkout, blockchain payment verification, paid-file delivery, analytics, and customer accounts are not active.
- Contact: rezza.pouya@gmail.com

## Intended payment scope
USDT only, on exactly two networks:
- TRON / TRC20
- Ethereum / ERC20

No fiat payments, BEP20, other tokens, or other networks are intended.

## Deployment
GitHub Pages serves the static site. Cloudflare Worker deployment and the post-deploy health check run through GitHub Actions when backend files change.

## Launch checklist
1. Complete and review product content, translations, prices, and refund terms.
2. Confirm business and crypto-collection eligibility in the operator's actual jurisdiction and under applicable provider terms.
3. Implement server-side order creation, independently verified on-chain payments, unique order identification, private file storage, and order-bound downloads.
4. Add rate limiting, abuse controls, audit logs, privacy/retention rules, and end-to-end security tests.
5. Test the complete purchase and delivery lifecycle on both supported chains before any live activation.
6. Obtain explicit operator approval before switching live payments on.

## Important
The receive page is informational only. Never send funds based on a wallet-address display alone. A static site or public API catalogue does not process orders, verify blockchain payments, or deliver paid products. No traffic, sales, or revenue is guaranteed. Never put seed phrases or private keys into GitHub, Cloudflare Worker variables, or chat.
