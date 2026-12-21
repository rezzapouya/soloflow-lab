const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers
    }
  });

const LANGUAGES = ["en", "fa", "zh", "es", "pt", "de", "ja", "ko", "hi", "ar", "fr", "ru"];
const SITE = "https://rezzapouya.github.io/soloflow-lab";

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = env.SITE_ORIGIN || "https://rezzapouya.github.io";
  if (origin !== allowed) return {};
  return {
    "access-control-allow-origin": allowed,
    "access-control-allow-methods": "GET,OPTIONS",
    "access-control-allow-headers": "content-type",
    "vary": "Origin"
  };
}

function product({ id, name, description, slug, proposedPrice }) {
  const pages = Object.fromEntries(
    LANGUAGES.map(lang => [lang, `${SITE}/${lang}-${slug}.html`])
  );
  const pdfs = Object.fromEntries(
    LANGUAGES.map(lang => [lang, `${SITE}/pdf/${lang}-${slug}.pdf`])
  );

  return {
    id,
    name,
    description,
    status: "free-beta",
    price: null,
    proposedPrice,
    currency: "USDT",
    saleEnabled: false,
    languages: LANGUAGES,
    files: {
      en: `${SITE}/products/${slug}.md`,
      fa: `${SITE}/products/${slug}-fa.md`
    },
    pages,
    pdfs
  };
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

async function servePrivateDownload(request, env, headers) {
  if (!env.PREMIUM_ASSETS) {
    return json({ error: "Private delivery storage is not configured." }, 503, headers);
  }
  if (!env.DB) {
    return json({ error: "Order storage is not configured." }, 503, headers);
  }

  const url = new URL(request.url);
  const token = url.searchParams.get("token") || "";
  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return json({ error: "A valid download token is required." }, 400, headers);
  }

  const tokenHash = await sha256Hex(token.toLowerCase());
  const row = await env.DB.prepare(
    `SELECT dt.object_key, dt.expires_at, dt.download_count, dt.max_downloads
       FROM download_tokens dt
       JOIN orders o ON o.id = dt.order_id
      WHERE dt.token_hash = ? AND o.status = 'fulfilled'
      LIMIT 1`
  ).bind(tokenHash).first();

  if (!row) return json({ error: "Download token is invalid or unavailable." }, 404, headers);

  const now = Math.floor(Date.now() / 1000);
  if (Number(row.expires_at) <= now || Number(row.download_count) >= Number(row.max_downloads)) {
    return json({ error: "Download token has expired or reached its download limit." }, 410, headers);
  }

  const objectKey = String(row.object_key || "");
  if (!objectKey.startsWith("paid/") || objectKey.includes("..") || objectKey.includes("\\\\") || objectKey.length > 240) {
    return json({ error: "Stored asset reference is invalid." }, 500, headers);
  }

  const object = await env.PREMIUM_ASSETS.get(objectKey);
  if (!object) return json({ error: "The private product file is not available yet." }, 404, headers);

  const consumed = await env.DB.prepare(
    `UPDATE download_tokens
        SET download_count = download_count + 1
      WHERE token_hash = ?
        AND expires_at > ?
        AND download_count < max_downloads
        AND EXISTS (
          SELECT 1 FROM orders
           WHERE orders.id = download_tokens.order_id
             AND orders.status = 'fulfilled'
        )
      RETURNING download_count`
  ).bind(tokenHash, now).first();

  if (!consumed) return json({ error: "Download token has expired or reached its download limit." }, 410, headers);

  const filename = objectKey.split("/").pop().replace(/[^a-zA-Z0-9._-]/g, "_");
  const responseHeaders = new Headers(headers);
  responseHeaders.set("content-type", object.httpMetadata?.contentType || "application/octet-stream");
  responseHeaders.set("content-disposition", `attachment; filename="${filename}"`);
  responseHeaders.set("content-length", String(object.size));
  responseHeaders.set("cache-control", "private, no-store, max-age=0");
  responseHeaders.set("pragma", "no-cache");
  responseHeaders.set("x-content-type-options", "nosniff");
  responseHeaders.set("content-security-policy", "sandbox");
  return new Response(object.body, { status: 200, headers: responseHeaders });
}

const catalog = [
  product({
    id: "ai-creator-starter-kit",
    name: "AI Creator Starter Kit",
    description: "A human-reviewed workflow, reusable prompts, quality checklist, and weekly publishing planner.",
    slug: "ai-creator-starter-kit",
    proposedPrice: "3.99"
  }),
  product({
    id: "solo-business-os",
    name: "Solo Business OS",
    description: "A lightweight operating system for weekly planning, projects, customer pipeline, procedures, and reviews.",
    slug: "solo-business-os",
    proposedPrice: "4.99"
  }),
  product({
    id: "ai-tool-decision-matrix",
    name: "AI Tool Decision Matrix",
    description: "A weighted, vendor-neutral framework for comparing AI tools by task fit, quality, privacy, reliability, and cost.",
    slug: "ai-tool-decision-matrix",
    proposedPrice: "2.99"
  }),
  {
    id: "all-three-bundle",
    name: "SoloFlow Lab Starter Bundle",
    description: "All three SoloFlow Lab digital kits in one language bundle.",
    status: "free-beta",
    price: null,
    proposedPrice: "8.99",
    currency: "USDT",
    saleEnabled: false,
    languages: LANGUAGES,
    pages: Object.fromEntries(LANGUAGES.map(lang => [lang, `${SITE}/${lang}.html`])),
    pdfs: Object.fromEntries(LANGUAGES.map(lang => [lang, `${SITE}/pdf/${lang}.pdf`]))
  }
];

export default {
  async fetch(request, env) {
    const headers = corsHeaders(request, env);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    const url = new URL(request.url);
    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({
        service: "SoloFlow Lab API",
        status: "scaffold",
        paymentsEnabled: false,
        checkoutAvailable: false,
        privateStorageConfigured: Boolean(env.PREMIUM_ASSETS)
      }, 200, headers);
    }

    if (url.pathname === "/api/download" && request.method === "GET") {
      return servePrivateDownload(request, env, headers);
    }

    if (url.pathname === "/api/catalog" && request.method === "GET") {
      return json({
        service: "SoloFlow Lab",
        catalogVersion: 2,
        currency: "USDT",
        supportedPaymentNetworks: ["TRC20", "ERC20"],
        paymentsEnabled: false,
        products: catalog
      }, 200, headers);
    }

    if (url.pathname.startsWith("/api/")) {
      return json({ error: "This API route is not available." }, 404, headers);
    }

    return new Response("Not found", { status: 404, headers });
  }
};
