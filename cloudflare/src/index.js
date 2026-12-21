const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });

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

const catalog = [
  {
    id: "ai-creator-starter-kit",
    name: "AI Creator Starter Kit",
    description: "A human-reviewed workflow, reusable prompts, quality checklist, and weekly publishing planner.",
    status: "free-beta",
    price: null,
    proposedPrice: "3.99",
    currency: "USDT",
    saleEnabled: false,
    languages: ["en", "fa"],
    files: {
      en: "https://rezzapouya.github.io/soloflow-lab/products/ai-creator-starter-kit.md",
      fa: "https://rezzapouya.github.io/soloflow-lab/products/ai-creator-starter-kit-fa.md"
    }
  },
  {
    id: "solo-business-os",
    name: "Solo Business OS",
    description: "A lightweight operating system for weekly planning, projects, customer pipeline, procedures, and reviews.",
    status: "free-beta",
    price: null,
    proposedPrice: "4.99",
    currency: "USDT",
    saleEnabled: false,
    languages: ["en", "fa"],
    files: {
      en: "https://rezzapouya.github.io/soloflow-lab/products/solo-business-os.md",
      fa: "https://rezzapouya.github.io/soloflow-lab/products/solo-business-os-fa.md"
    }
  },
  {
    id: "ai-tool-decision-matrix",
    name: "AI Tool Decision Matrix",
    description: "A weighted, vendor-neutral framework for comparing AI tools by task fit, quality, privacy, reliability, and cost.",
    status: "free-beta",
    price: null,
    proposedPrice: "2.99",
    currency: "USDT",
    saleEnabled: false,
    languages: ["en", "fa"],
    files: {
      en: "https://rezzapouya.github.io/soloflow-lab/products/ai-tool-decision-matrix.md",
      fa: "https://rezzapouya.github.io/soloflow-lab/products/ai-tool-decision-matrix-fa.md"
    }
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
      return json({ service: "SoloFlow Lab API", status: "scaffold", paymentsEnabled: false }, 200, headers);
    }

    if (url.pathname === "/api/catalog" && request.method === "GET") {
      return json({ service: "SoloFlow Lab", products: catalog }, 200, headers);
    }

    if (url.pathname.startsWith("/api/")) {
      return json({ error: "This API route is not available." }, 404, headers);
    }

    return new Response("Not found", { status: 404, headers });
  }
};
