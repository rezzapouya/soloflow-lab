# SoloFlow Lab Cloudflare backend

## Current deployment

- Worker: `shiny-firefly-7c15`
- Public endpoint: `https://shiny-firefly-7c15.rezza-pouya.workers.dev`
- D1 database: `soloflow-lab-orders`
- D1 binding: `DB`
- Public health check: `/api/health`

Deployment is managed by GitHub Actions from `.github/workflows/deploy-cloudflare.yml`. Pushes to `main` that change `cloudflare/**` or the deployment workflow run JavaScript syntax validation, apply the D1 schema, deploy the Worker, and verify the live health endpoint.

## Intended payment scope

SoloFlow Lab's intended payment methods are **USDT only**:
- TRON network: TRC20.
- Ethereum network: ERC20.

There is no fiat checkout. BEP20, other networks, and other tokens are not supported.

## Draft introductory pricing (not for sale)

The proposed one-time prices are:

| Product | Proposed price |
|---|---:|
| AI Creator Starter Kit | 3.99 USDT |
| Solo Business OS | 4.99 USDT |
| AI Tool Decision Matrix | 2.99 USDT |
| All-three bundle | 8.99 USDT |

These are planning values only. The API catalogue may expose them as `proposedPrice`; the actual `price` remains null and `saleEnabled` remains false. No checkout or payment request is enabled. All products remain free-beta until private paid editions and secure delivery are ready.

## Current safe operating mode

The Worker is intentionally a scaffold:
- `GET /api/health` reports service health and confirms payments remain disabled.
- `GET /api/catalog` returns four read-only catalogue entries (three kits plus the all-three bundle), draft price hints, and page/PDF links for all 12 published languages. Actual prices remain null and every entry has `saleEnabled: false`.
- Other `/api/*` routes are not available and do not accept orders.
- `PAYMENTS_ENABLED` is `false`.
- No order intake, payment verification, or automatic product delivery is active.
- The public receiving-address page is informational only. It is not a checkout or proof-of-payment system.

Do not ask customers to send funds for a product until checkout, server-side payment verification, and delivery have been implemented and tested end to end.

## Requirements before accepting payments

1. Confirm that the operator's country, Cloudflare account, data providers, and intended business activity are eligible under applicable laws and provider terms. Do not bypass geographic, sanctions, or identity restrictions.
2. Approve exact USDT prices for each product and publish clear cancellation/refund terms.
3. Implement independent TRC20 and ERC20 USDT verification. Check the canonical token contract, destination wallet, exact amount, chain, successful transaction receipt, required confirmations, and duplicate/replay prevention. Never trust screenshots or client-side payment claims.
4. The existing shared wallet addresses are not sufficient to identify concurrent orders reliably. Prefer a pool of unique per-order deposit addresses derived from an offline-controlled wallet. Never upload seed phrases or private keys.
5. Keep provider credentials in Cloudflare Worker secrets. Never commit API keys, wallet recovery phrases, or private keys to GitHub.
6. Store paid files in private object storage. Issue short-lived, order-bound download links only after server-side payment verification.
7. Add rate limiting, abuse controls, audit logging, privacy and retention rules, and end-to-end tests for wrong-network, underpayment, overpayment, reorgs, and duplicate transaction hashes.
8. Test the complete purchase and delivery lifecycle in a safe test environment before enabling any live payment feature.

See [PAYMENTS-ARCHITECTURE.md](PAYMENTS-ARCHITECTURE.md) for the proposed direct-wallet design and go-live gates.

## Deployment and health check

GitHub Actions runs the health check after every deployment. The expected response is JSON containing:

```json
{
  "service": "SoloFlow Lab API",
  "status": "scaffold",
  "paymentsEnabled": false,
  "checkoutAvailable": false
}
```

The health check is not a payment readiness check. Keep payments disabled until every requirement above is complete.


## Public catalogue response

The Worker catalogue lists English, Persian, Chinese, Spanish, Portuguese, German, Japanese, Korean, Hindi, Arabic, French, and Russian. Each individual kit exposes a localized HTML page and PDF link for each language. The bundle exposes the corresponding language hub and combined PDF. These are currently free-beta public resources, not paid files.

The API intentionally has no order-creation or payment-verification route. Its health endpoint must continue to report `paymentsEnabled: false` and `checkoutAvailable: false`. Deployment checks enforce these safe defaults, the four catalogue entries, all 12 languages, and draft-only prices.


## R2 deployment permission

The deployment workflow provisions the private bucket `soloflow-lab-private-assets` and binds it only to the Worker. The deployment token has been updated to include **Workers R2 Storage: Edit**, while retaining Worker and D1 permissions. Because the token was edited in place, the GitHub Actions secret normally does not need to change. The latest deployment attempt reached the R2 API and returned error **10042 (NotEntitled)**, which means the account must first enable/subscribe to R2. In the Cloudflare Dashboard, open **R2 Object Storage** and complete the account's R2 activation/subscription flow. Then rerun the `Deploy SoloFlow Lab API` workflow. Do not create a public bucket, enable `r2.dev`, or connect a public custom domain. Cloudflare documents 10042 as an account entitlement/subscription issue: https://developers.cloudflare.com/r2/api/error-codes/ .

GitHub secret settings: https://github.com/rezzapouya/soloflow-lab/settings/secrets/actions
Cloudflare API tokens: https://dash.cloudflare.com/profile/api-tokens

The R2 bucket must remain private: do not enable public access, a public development URL, or a public custom domain.


## Private storage alternative: Backblaze B2

The Worker now supports private object downloads from Backblaze B2 through its S3-compatible API. The integration uses AWS Signature Version 4 and never makes the bucket public. Cloudflare R2 is not required for this storage path.

Backblaze B2's published pricing includes the first 10 GB of storage free, then starts at $6.95/TB/month; egress is free up to 3x average stored data, and there are no minimum file-size or storage-duration fees. See https://www.backblaze.com/cloud-storage/pricing .

### Account-side setup that cannot be performed by repository automation

1. Create/enable a Backblaze account and enable B2 Cloud Storage.
2. Create a **private** bucket. Do not choose public access.
3. Create a bucket-scoped application key with read-only access for downloads. If a future upload pipeline is added, create a separate narrowly scoped write key rather than broadening the download key.
4. Record the S3 endpoint and region shown for that bucket.
5. Add the two credentials as GitHub Actions repository secrets named `B2_KEY_ID` and `B2_APP_KEY`:
   https://github.com/rezzapouya/soloflow-lab/settings/secrets/actions
6. Set `B2_ENDPOINT`, `B2_BUCKET`, and `B2_REGION` in `cloudflare/wrangler.toml` using the exact endpoint, bucket name, and region from the Backblaze console. These are configuration values, not secrets.
7. Upload paid files only under the `paid/` prefix using a separate secure upload process. Do not put paid assets in the public GitHub Pages repository.

The deploy workflow installs the two credentials as encrypted Worker secrets if both GitHub secrets are present. The Worker reports private storage as configured only when the endpoint, bucket, region, and both credentials are available.

**Important:** Backblaze account creation, any identity/billing verification it requires, bucket creation, and issuing credentials require the account owner. Automation cannot lawfully or securely invent account credentials or accept provider terms on the owner's behalf. Do not send credentials in chat. Until setup is complete, checkout and payments remain disabled.
