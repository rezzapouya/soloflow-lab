# SoloFlow Lab

A responsive static website and digital-resource storefront focused on practical AI workflows for creators and small teams.

## Live site
https://rezzapouya.github.io/soloflow-lab/

## Current status
- Public home page, product catalogue, privacy and disclosure pages.
- Three complete digital kits are published as free betas in English and Persian under `products/`: AI Creator Starter Kit, Solo Business OS, and AI Tool Decision Matrix.
- Solo Business OS and AI Tool Decision Matrix remain in development.
- Cloudflare Worker exposes `GET /api/health` and `GET /api/catalog`.
- D1 database schema is prepared for future order records.
- Checkout, blockchain payment verification, paid-file delivery, analytics, and customer accounts are not active.
- Contact: rezza.pouya@gmail.com

## Deployment
GitHub Pages serves the static site. Cloudflare Worker deployment and the post-deploy health check run through GitHub Actions when backend files change.

## Launch checklist
1. Complete and review product content, translations, compatibility, pricing, and refund terms.
2. Add privacy-respecting analytics and Search Console only after reviewing provider availability and privacy requirements.
3. Confirm business and payment-provider eligibility in the operator's jurisdiction.
4. Implement server-side order creation, independently verified payments, private file storage, and order-bound downloads.
5. Add rate limiting, abuse controls, audit logs, retention rules, and end-to-end security tests.
6. Test the complete lifecycle before accepting any payment.

## Important
The receive page is informational only. Never send funds based on a wallet-address display alone. A static site or public API catalogue does not process orders, verify blockchain payments, or deliver paid products. No traffic, sales, or revenue is guaranteed.
