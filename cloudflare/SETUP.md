# SoloFlow Lab Cloudflare backend

## Current deployment

- Worker: `shiny-firefly-7c15`
- Public endpoint: `https://shiny-firefly-7c15.rezza-pouya.workers.dev`
- D1 database: `soloflow-lab-orders`
- D1 binding: `DB`
- Public health check: `/api/health`

Deployment is managed by GitHub Actions from `.github/workflows/deploy-cloudflare.yml`. Pushes to `main` that change `cloudflare/**` or the deployment workflow run JavaScript syntax validation, apply the D1 schema, deploy the Worker, and verify the live health endpoint.

## Current safe operating mode

The Worker is intentionally a scaffold:
- `GET /api/health` reports service health and confirms payments remain disabled.
- `GET /api/catalog` returns the public, read-only product catalogue and published resource links.
- Other `/api/*` routes are not available and do not accept orders.
- `PAYMENTS_ENABLED` is `false`.
- No order intake, payment verification, or automatic product delivery is active.
- The public receiving-address page is informational only. It is not a checkout or proof-of-payment system.

Do not ask customers to send funds for a product until checkout, server-side payment verification, and delivery have been implemented and tested end to end.

## Requirements before accepting payments

1. Confirm that the operator's country, Cloudflare account, data providers, and intended business activity are eligible under applicable laws and provider terms. Do not bypass geographic, sanctions, or identity restrictions.
2. Publish finished products with stable IDs, exact prices, supported languages, tested files, refund terms, and support information.
3. Implement independent TRC20 and ERC20 USDT verification. Check the canonical token contract, destination wallet, exact amount, chain, successful transaction receipt, required confirmations, and duplicate/replay prevention. Never trust screenshots or client-side payment claims.
4. Keep provider credentials in Cloudflare Worker secrets. Never commit API keys, wallet recovery phrases, or private keys to GitHub.
5. Store paid files in private object storage. Issue short-lived, order-bound download links only after server-side payment verification.
6. Add rate limiting, abuse controls, audit logging, privacy and retention rules, and end-to-end tests for wrong-network, underpayment, overpayment, reorgs, and duplicate transaction hashes.
7. Test the complete purchase and delivery lifecycle in a safe test environment before enabling any live payment feature.

## Deployment and health check

GitHub Actions runs the health check after every deployment. The expected response is JSON containing:

```json
{
  "service": "SoloFlow Lab API",
  "status": "scaffold",
  "paymentsEnabled": false
}
```

The health check is not a payment readiness check. Keep payments disabled until every requirement above is complete.
