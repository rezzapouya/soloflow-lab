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
        checkoutAvailable: false
      }, 200, headers);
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
