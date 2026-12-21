# SoloFlow Lab Cloudflare backend scaffold

This folder is a **non-payment scaffold**. It does not accept orders, verify transfers, or deliver files. The Worker intentionally fails closed until the remaining launch requirements are completed.

## 1. Create the Cloudflare resources

1. Sign in to the Cloudflare account in your own browser.
2. Open **Workers & Pages** and create a Worker named `soloflow-lab-api`.
3. Create a D1 database named `soloflow-lab-orders`.
4. In the D1 console, run the SQL from `cloudflare/schema.sql`.
5. Copy the D1 database ID into `cloudflare/wrangler.toml`, replacing the placeholder.
6. Deploy the Worker from this folder using Wrangler, or connect the GitHub repository in the Cloudflare dashboard and set the Worker root directory to `cloudflare`.

## 2. Required launch work (not yet implemented)

- Confirm that the account, Cloudflare services, blockchain data providers, and any payout/payment providers may lawfully serve the operator's country and intended business activity. Do not bypass geographic or sanctions restrictions.
- Publish a completed product catalogue with stable product IDs, exact prices, currencies, refund terms, and tested downloadable files.
- Implement independent TRC20 and ERC20 USDT transaction verification. Verification must check the canonical token contract, recipient, exact amount, chain, successful receipt, required confirmations, and replay/duplicate transaction prevention. Never trust a customer-provided screenshot or a client-side success flag.
- Use server-side secrets for provider API keys. Add them through Cloudflare **Worker Settings → Variables and Secrets**. Never commit secrets or wallet recovery phrases to GitHub.
- Store paid files in private object storage and issue short-lived, single-purpose download links only after server-side verification.
- Add rate limits, abuse controls, audit events, privacy/retention rules, support contact, and end-to-end tests including wrong-network and duplicate-transaction cases.

## 3. Safe current status

The Worker currently exposes only `GET /api/health`. All other `/api/*` routes return HTTP 503. This is intentional. No customer payment should be sent based on this scaffold.

## 4. Deployment validation

After deployment, open:

`https://YOUR-WORKER-SUBDOMAIN.workers.dev/api/health`

Expected response includes `"status":"scaffold"` and `"paymentsEnabled":false`.

Do not change that flag or enable checkout until every launch requirement above is implemented and tested. A public wallet address alone is not a secure payment checkout system.
