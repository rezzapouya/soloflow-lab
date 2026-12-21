const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = env.SITE_ORIGIN || "https://rezzapouya.github.io";
  if (origin !== allowed) return {};
  return {
    "access-control-allow-origin": allowed,
    "access-control-allow-methods": "GET,POST,OPTIONS",
    "access-control-allow-headers": "content-type",
    "vary": "Origin"
  };
}

export default {
  async fetch(request, env) {
    const headers = corsHeaders(request, env);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    const url = new URL(request.url);
    if (url.pathname === "/api/health" && request.method === "GET") {
      return new Response(JSON.stringify({
        service: "SoloFlow Lab API",
        status: "scaffold",
        paymentsEnabled: false
      }), {
        headers: { ...headers, "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
      });
    }

    // Fail closed: do not accept orders or claim payment until the product
    // catalogue, verified chain adapters, secrets, and delivery storage exist.
    if (url.pathname.startsWith("/api/")) {
      return new Response(JSON.stringify({
        error: "Payment and order endpoints are not configured yet."
      }), {
        status: 503,
        headers: { ...headers, "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
      });
    }

    return new Response("Not found", { status: 404, headers });
  }
};
